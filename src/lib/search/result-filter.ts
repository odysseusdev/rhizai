/** the filters on the results screen, in the order of the chips */
export const RESULT_FILTERS = ["all", "words", "roots", "patterns"] as const;

/** which group of results is shown: all three, or one picked with a chip */
export type ResultFilter = (typeof RESULT_FILTERS)[number];

/** one group of results: every filter but `all` */
export type ResultGroup = Exclude<ResultFilter, "all">;

/**
 * reads a filter from the address.
 * @param value the `filter` value in the address, or null when there is none
 * @returns the filter, or `all` when the value is missing or not one of the filters
 */
export function parseResultFilter(value: string | null): ResultFilter {
  return RESULT_FILTERS.find((filter) => filter === value) ?? "all";
}
