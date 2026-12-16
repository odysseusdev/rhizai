import type { UseQueryOptions } from "@tanstack/react-query";
import { DATA_FILE_URLS } from "./dictionary-files";
import {
  type DataFileName,
  type DataFiles,
  parseDataFile,
  SERVED_FILE_NAMES,
} from "./dictionary-schemas";

/** where a file, or a set of files, is: waiting or arriving, failed, or here with what `Ready` adds */
export type FileLoadState<Ready extends object> =
  | { status: "loading"; retry: () => void }
  | { status: "error"; retry: () => void }
  | ({ status: "ready"; retry: () => void } & Ready);

/**
 * fetches one file and checks its shape. a bad response or a bad shape both throw, so the caller sees one kind of
 * failure and nothing partial is used.
 * @param fileName which file to fetch
 * @returns the parsed, typed file
 */
async function fetchDataFile<Name extends DataFileName>(
  fileName: Name,
): Promise<DataFiles[Name]> {
  // resolved against the page, since the urls are root-relative and fetch needs a full one outside the browser
  const url: URL = new URL(DATA_FILE_URLS[fileName], window.location.href);
  const response: Response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `${SERVED_FILE_NAMES[fileName]} did not load (status ${response.status})`,
    );
  }
  return parseDataFile(fileName, await response.json());
}

/**
 * the query key for one file.
 * @param fileName which file
 * @returns the key
 */
export function dataFileQueryKey(fileName: DataFileName): [string, string] {
  return ["data-file", fileName];
}

/**
 * the query for one file. nothing is fetched until `enabled` is true, and once fetched the file is kept for the visit.
 * a failure is not retried on its own: retrying is the user's choice, through a retry button.
 * @param fileName which file
 * @param enabled whether to start fetching it
 * @returns options for `useQuery`
 */
export function dataFileQuery<Name extends DataFileName>(
  fileName: Name,
  enabled: boolean,
): UseQueryOptions<DataFiles[Name], Error, DataFiles[Name], [string, string]> {
  return {
    queryKey: dataFileQueryKey(fileName),
    queryFn: (): Promise<DataFiles[Name]> => fetchDataFile(fileName),
    enabled,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
    refetchOnWindowFocus: false,
  };
}
