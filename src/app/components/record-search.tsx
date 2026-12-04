import { useEffect } from "react";
import { useRecentSearches } from "@/state/recent-searches-provider";

type RecordSearchProps = {
  /** what the person searched to get here, from the address. empty when they did not search. */
  searchText: string;
};

/**
 * puts the search that led here into the recent searches. it is shown only for an entry that was found, so a not-found
 * address records nothing, and it records nothing when there was no search text. opening the same entry again, by a reload or
 * the back button, only moves the text to the front of the list. it draws nothing.
 * @param props the props
 * @param props.searchText the search text
 * @returns nothing
 */
export function RecordSearch({
  searchText,
}: RecordSearchProps): React.JSX.Element | null {
  const { recordSearch } = useRecentSearches();
  useEffect(() => {
    recordSearch(searchText);
  }, [searchText, recordSearch]);
  return null;
}
