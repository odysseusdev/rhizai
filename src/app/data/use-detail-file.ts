import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import type { DetailData } from "../../lib/schema";
import { DETAIL_FILE_URLS } from "./dictionary-files";
import { type DetailFileName, parseDetailFile } from "./dictionary-schemas";

/** where one detail file is: waiting or arriving, failed, or here */
export type DetailFileState<Name extends DetailFileName> =
  | { status: "loading"; retry: () => void }
  | { status: "error"; retry: () => void }
  | { status: "ready"; data: DetailData[Name]; retry: () => void };

/**
 * fetches one detail file and checks its shape. a bad response or a bad shape both throw, so the caller sees one kind of failure.
 * @param fileName which detail file to fetch
 * @returns the parsed, typed file
 */
async function fetchDetailFile<Name extends DetailFileName>(
  fileName: Name,
): Promise<DetailData[Name]> {
  // resolved against the page, since the urls are root-relative and fetch needs a full one outside the browser
  const url: URL = new URL(DETAIL_FILE_URLS[fileName], window.location.href);
  const response: Response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${fileName} did not load (status ${response.status})`);
  }
  return parseDetailFile(fileName, await response.json());
}

/**
 * one query for one detail file. nothing is fetched until `enabled` is true, and once fetched the file is kept for the visit,
 * so a second word reads from it with no request. a failure is not retried on its own, only through `retry`.
 * @param fileName which detail file
 * @param enabled whether to start fetching it, which is when its row is opened
 * @returns the file's state
 */
export function useDetailFile<Name extends DetailFileName>(
  fileName: Name,
  enabled: boolean,
): DetailFileState<Name> {
  const query = useQuery({
    queryKey: ["detail", fileName],
    queryFn: () => fetchDetailFile(fileName),
    enabled,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const refetch = query.refetch;
  const retry = useCallback((): void => {
    void refetch();
  }, [refetch]);

  if (query.isError) {
    return { status: "error", retry };
  }
  if (query.data === undefined) {
    return { status: "loading", retry };
  }
  return { status: "ready", data: query.data, retry };
}
