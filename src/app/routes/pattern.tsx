import { useParams, useSearchParams } from "react-router";
import { EntryNotFound } from "@/components/entry-not-found";
import { Frame } from "@/components/frame";
import { LoadState } from "@/components/load-state";
import { PatternView } from "@/components/pattern-view";
import { useRequiredDictionary } from "@/data/dictionary-provider";
import { parseEntryId } from "./entry-paths";

/**
 * the pattern screen at `/pattern/:patternId`. `word` in the address is the word the user came from.
 * @returns the screen
 */
export function PatternScreen(): React.JSX.Element {
  const { patternId: patternSegment } = useParams();
  const [parameters] = useSearchParams();
  const dictionary = useRequiredDictionary();
  const patternId: number | undefined = parseEntryId(patternSegment);

  return (
    <Frame>
      {dictionary.status !== "ready" ? (
        <LoadState status={dictionary.status} onRetry={dictionary.retry} />
      ) : patternId === undefined ||
        dictionary.data.patterns[patternId] === undefined ? (
        <EntryNotFound />
      ) : (
        <PatternView
          data={dictionary.data}
          patternId={patternId}
          searchText={parameters.get("q") ?? ""}
          currentLemmaId={parseEntryId(parameters.get("word") ?? undefined)}
        />
      )}
    </Frame>
  );
}
