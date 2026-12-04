import { useMemo } from "react";
import { Frame } from "@/components/frame";
import { LoadState } from "@/components/load-state";
import { ResultsSkeleton } from "@/components/results-skeleton";
import { ResultsView } from "@/components/results-view";
import { useRequiredDictionary } from "@/data/dictionary-provider";
import { useSearchText } from "@/state/use-search-text";
import { useSettledText } from "@/state/use-settled-text";
import {
  type SearchResults,
  searchDictionary,
} from "../../lib/search/search-dictionary";

/**
 * the results screen. the text comes from the address, and an empty text shows the frame's empty state.
 * @returns the screen
 */
export function SearchResultsScreen(): React.JSX.Element {
  const { text } = useSearchText();
  const settledText: string = useSettledText(text);
  const dictionary = useRequiredDictionary();
  const results: SearchResults | undefined = useMemo(
    () =>
      dictionary.status === "ready" && settledText.trim() !== ""
        ? searchDictionary(dictionary.data, dictionary.index, settledText)
        : undefined,
    [dictionary, settledText],
  );

  // one tree for both cases, so the frame and the pill in it stay mounted when the text is cleared
  const isEmpty: boolean = text.trim() === "";
  return (
    <>
      <title>{isEmpty ? "Search · rhizai" : `${text} · rhizai`}</title>
      <Frame layout={isEmpty ? "panes" : "results"}>
        {isEmpty ? undefined : dictionary.status === "ready" &&
          results !== undefined ? (
          // keyed on the query, so each new list fades in from part way, with no blank frame. see `results-in` in the styles.
          <div key={results.query} className="results-in">
            <ResultsView results={results} data={dictionary.data} />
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
