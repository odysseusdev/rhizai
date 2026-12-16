import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import type { DetailData } from "../../lib/schema";
import { dataFileQuery, type FileLoadState } from "./data-file-query";
import type { DetailFileName } from "./dictionary-schemas";

/** where one detail file is: waiting or arriving, failed, or here */
export type DetailFileState<Name extends DetailFileName> = FileLoadState<{
  data: DetailData[Name];
}>;

/**
 * one detail file. nothing is fetched until `enabled` is true, and once fetched the file is kept for the visit,
 * so a second word reads from it with no request. a failure is not retried on its own, only through `retry`.
 * @param fileName which detail file
 * @param enabled whether to start fetching it, which is when its row is opened
 * @returns the file's state
 */
export function useDetailFile<Name extends DetailFileName>(
  fileName: Name,
  enabled: boolean,
): DetailFileState<Name> {
  const query = useQuery(dataFileQuery(fileName, enabled));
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
