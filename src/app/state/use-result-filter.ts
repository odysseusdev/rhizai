import { useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { searchPath } from "@/routes/paths";
import {
  parseResultFilter,
  type ResultFilter,
} from "../../lib/search/result-filter";
import { useSearchText } from "./use-search-text";

/**
 * the group picked with a filter chip lives in the address (`&filter=`), so it survives a reload, can be shared and
 * the back button returns to the one before. picking a chip adds a history entry, unlike typing, which replaces it.
 * the search text is not changed, and changing the text drops the filter (see `searchPath`).
 * @returns the filter in the address (`all` when there is none or it is unknown), and a function that picks another
 */
export function useResultFilter(): {
  filter: ResultFilter;
  setFilter: (next: ResultFilter) => void;
} {
  const [parameters] = useSearchParams();
  const navigate = useNavigate();
  const { text } = useSearchText();
  const filter: ResultFilter = parseResultFilter(parameters.get("filter"));

  const setFilter = useCallback(
    (next: ResultFilter): void => {
      // the chip has focus, so the pill must not take it
      navigate(searchPath(text, next), { state: { keepFocus: false } });
    },
    [navigate, text],
  );

  return { filter, setFilter };
}
