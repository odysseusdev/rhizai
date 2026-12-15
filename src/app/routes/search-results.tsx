import { useMemo } from "react";
import { Frame } from "@/components/frame";
import { LoadState } from "@/components/load-state";
import { RecentSearchesList } from "@/components/recent-searches-list";
import { ResultsSkeleton } from "@/components/results-skeleton";
import { ResultsView } from "@/components/results-view";
import { useRequiredDictionary } from "@/data/dictionary-provider";
import { useRecentSearches } from "@/state/recent-searches-provider";
import { useResultFilter } from "@/state/use-result-filter";
import { useSearchText } from "@/state/use-search-text";
import { useSettledText } from "@/state/use-settled-text";
import {
  type SearchResults,
  searchDictionary,
} from "../../lib/search/search-dictionary";

/**
 * the results screen. the text comes from the address. an empty text shows the recent searches, or the frame's empty state when there are none.
 * @returns the screen
 */
export function SearchResultsScreen(): React.JSX.Element {
  const { text } = useSearchText();
  const { recents } = useRecentSearches();
  const settledText: string = useSettledText(text);
  const { filter, setFilter } = useResultFilter();
  const dictionary = useRequiredDictionary();
  const results: SearchResults | undefined = useMemo(
    () =>
      dictionary.status === "ready" && settledText.trim() !== ""
        ? searchDictionary(
            dictionary.data,
            dictionary.index,
            settledText,
            filter,
          )
        : undefined,
    [dictionary, settledText, filter],
  );

  // one tree for both cases, so the frame and the pill in it stay mounted when the text is cleared
  const isEmpty: boolean = text.trim() === "";
  return (
    <>
      <title>{isEmpty ? "Search · rhizai" : `${text} · rhizai`}</title>
      <Frame layout={isEmpty ? "panes" : "results"}>
        {isEmpty ? (
          // with no recent searches the frame's own empty state shows
          recents.length > 0 ? (
            <>
              <h1 className="sr-only">Search</h1>
              <RecentSearchesList className="mx-auto w-full max-w-md px-4 pt-6" />
            </>
          ) : undefined
        ) : dictionary.status === "ready" && results !== undefined ? (
          // keyed on the query, so each new list fades in from part way, with no blank frame. see `results-in` in the styles.
          <div key={results.query} className="results-in">
            <ResultsView
              results={results}
              data={dictionary.data}
              filter={filter}
              onFilterChange={setFilter}
            />
          </div>
        ) : dictionary.status === "error" ? (
          <LoadState status="error" onRetry={dictionary.retry} />
        ) : (
          <ResultsSkeleton />
        )}
      </Frame>
    </>
  );
}
