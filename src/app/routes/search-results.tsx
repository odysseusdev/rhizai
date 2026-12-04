import { useMemo } from "react";
import { Frame } from "@/components/frame";
import { LoadState } from "@/components/load-state";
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
          <ResultsView results={results} data={dictionary.data} />
        ) : (
          <LoadState
            status={dictionary.status === "error" ? "error" : "loading"}
            onRetry={dictionary.retry}
          />
        )}
      </Frame>
    </>
  );
}
