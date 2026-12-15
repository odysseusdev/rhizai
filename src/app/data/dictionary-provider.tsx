import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { DictionaryData } from "../../lib/schema";
import {
  buildSearchIndex,
  type SearchIndex,
} from "../../lib/search/build-search-index";
import { DICTIONARY_FILE_URLS } from "./dictionary-files";
import {
  type DictionaryFileName,
  parseDictionaryFile,
} from "./dictionary-schemas";

/** where the dictionary is: not asked for yet or still arriving, failed, or all here */
export type DictionaryState =
  | { status: "loading"; retry: () => void }
  | { status: "error"; retry: () => void }
  | {
      status: "ready";
      data: DictionaryData;
      /** lookups search needs, built once when the files are ready */
      index: SearchIndex;
      retry: () => void;
    };

type DictionaryContextValue = {
  state: DictionaryState;
  /** starts fetching the files if that has not happened yet */
  request: () => void;
};

const DictionaryContext = createContext<DictionaryContextValue | null>(null);

/**
 * fetches one dictionary file and checks its shape. a bad response or a bad shape both throw, so the
 * caller sees one kind of failure and nothing partial is used.
 * @param fileName which file to fetch
 * @returns the parsed, typed file
 */
async function fetchDictionaryFile<Name extends DictionaryFileName>(
  fileName: Name,
): Promise<DictionaryData[Name]> {
  // resolved against the page, since the urls are root-relative and fetch needs a full one outside the browser
  const url: URL = new URL(
    DICTIONARY_FILE_URLS[fileName],
    window.location.href,
  );
  const response: Response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `${fileName}.json did not load (status ${response.status})`,
    );
  }
  return parseDictionaryFile(fileName, await response.json());
}

/**
 * one query for one file. each is fetched once per visit, then kept.
 * @param fileName which file
 * @param enabled whether to start fetching it
 * @returns the query result
 */
function useDictionaryFile<Name extends DictionaryFileName>(
  fileName: Name,
  enabled: boolean,
): UseQueryResult<DictionaryData[Name]> {
  return useQuery({
    queryKey: ["dictionary", fileName],
    queryFn: () => fetchDictionaryFile(fileName),
    enabled,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    // retrying is the user's choice, through the retry button
    retry: false,
    refetchOnWindowFocus: false,
  });
}

type DictionaryProviderProps = {
  children: ReactNode;
};

/**
 * holds the dictionary for the app. nothing is fetched until a view asks for it with `useRequestDictionary`
 * or `useRequiredDictionary`, so the landing screen never waits on the files.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element
 */
export function DictionaryProvider({
  children,
}: DictionaryProviderProps): React.JSX.Element {
  const [requested, setRequested] = useState<boolean>(false);
  const lemmas = useDictionaryFile("lemmas", requested);
  const roots = useDictionaryFile("roots", requested);
  const patterns = useDictionaryFile("patterns", requested);
  const labels = useDictionaryFile("labels", requested);
  const forms = useDictionaryFile("forms", requested);

  const request = useCallback((): void => setRequested(true), []);

  const retry = useCallback((): void => {
    for (const query of [lemmas, roots, patterns, labels, forms]) {
      if (query.isError) {
        void query.refetch();
      }
    }
  }, [lemmas, roots, patterns, labels, forms]);

  // built from the query data, which keeps its identity between renders, so the index is made once
  const data: DictionaryData | undefined = useMemo(
    () =>
      lemmas.data === undefined ||
      roots.data === undefined ||
      patterns.data === undefined ||
      labels.data === undefined ||
      forms.data === undefined
        ? undefined
        : {
            lemmas: lemmas.data,
            roots: roots.data,
            patterns: patterns.data,
            labels: labels.data,
            forms: forms.data,
          },
    [lemmas.data, roots.data, patterns.data, labels.data, forms.data],
  );
  const index: SearchIndex | undefined = useMemo(
    () => (data === undefined ? undefined : buildSearchIndex(data)),
    [data],
  );

  const hasError: boolean =
    lemmas.isError ||
    roots.isError ||
    patterns.isError ||
    labels.isError ||
    forms.isError;
  const state: DictionaryState = useMemo(() => {
    if (hasError) {
      return { status: "error", retry };
    }
    if (data === undefined || index === undefined) {
      return { status: "loading", retry };
    }
    return { status: "ready", retry, data, index };
  }, [hasError, data, index, retry]);

  const value: DictionaryContextValue = useMemo(
    () => ({ state, request }),
    [state, request],
  );

  return (
    <DictionaryContext.Provider value={value}>
      {children}
    </DictionaryContext.Provider>
  );
}

/**
 * reads the dictionary context.
 * @returns the context value
 * @throws if used outside `DictionaryProvider`
 */
function useDictionaryContext(): DictionaryContextValue {
  const value: DictionaryContextValue | null = useContext(DictionaryContext);
  if (value === null) {
    throw new Error(
      "the dictionary hooks need a DictionaryProvider above them",
    );
  }
  return value;
}

/**
 * gives the function that starts fetching the dictionary, for things like a search pill taking focus.
 * @returns a function that is safe to call any number of times
 */
export function useRequestDictionary(): () => void {
  return useDictionaryContext().request;
}

/**
 * reads where the dictionary is up to without starting the fetch, for things that only use it once it is here,
 * such as Enter in the search pill.
 * @returns the dictionary state
 */
export function useDictionaryState(): DictionaryState {
  return useDictionaryContext().state;
}

/**
 * for views that cannot show anything without the dictionary: starts the fetch when the view appears
 * and returns where it is up to.
 * @returns the dictionary state
 */
export function useRequiredDictionary(): DictionaryState {
  const { state, request } = useDictionaryContext();
  useEffect(() => {
    request();
  }, [request]);
  return state;
}
