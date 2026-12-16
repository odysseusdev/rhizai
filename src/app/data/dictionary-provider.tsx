import {
  type QueryClient,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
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
import {
  dataFileQuery,
  dataFileQueryKey,
  type FileLoadState,
} from "./data-file-query";
import type { DictionaryFileName } from "./dictionary-schemas";

/** where the dictionary is: not asked for yet or still arriving, failed, or all here */
export type DictionaryState = FileLoadState<{
  data: DictionaryData;
  /** lookups search needs, built once when the files are ready */
  index: SearchIndex;
}>;

/** the files search needs, all fetched together */
const DICTIONARY_FILE_NAMES: DictionaryFileName[] = [
  "lemmas",
  "roots",
  "patterns",
  "labels",
  "forms",
];

type DictionaryContextValue = {
  state: DictionaryState;
  /** starts fetching the files if that has not happened yet */
  request: () => void;
};

const DictionaryContext = createContext<DictionaryContextValue | null>(null);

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
  const queryClient: QueryClient = useQueryClient();
  const lemmas = useQuery(dataFileQuery("lemmas", requested));
  const roots = useQuery(dataFileQuery("roots", requested));
  const patterns = useQuery(dataFileQuery("patterns", requested));
  const labels = useQuery(dataFileQuery("labels", requested));
  const forms = useQuery(dataFileQuery("forms", requested));

  const request = useCallback((): void => setRequested(true), []);

  // goes through the query client, not the query results, which are new objects every render. that keeps `retry`,
  // and so the state and the context value below, the same between renders until something changes.
  const retry = useCallback((): void => {
    for (const fileName of DICTIONARY_FILE_NAMES) {
      void queryClient.refetchQueries({
        queryKey: dataFileQueryKey(fileName),
        exact: true,
        predicate: (query) => query.state.status === "error",
      });
    }
  }, [queryClient]);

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
