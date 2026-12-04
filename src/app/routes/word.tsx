import { useParams, useSearchParams } from "react-router";
import { EntryNotFound } from "@/components/entry-not-found";
import { Frame } from "@/components/frame";
import { LoadState } from "@/components/load-state";
import { WordView } from "@/components/word-view";
import { useRequiredDictionary } from "@/data/dictionary-provider";
import { parseEntryId } from "./entry-paths";

/**
 * the word screen at `/word/:lemmaId`. the search text in the address lets the word say which form was searched.
 * @returns the screen
 */
export function WordScreen(): React.JSX.Element {
  const { lemmaId: lemmaSegment } = useParams();
  const [parameters] = useSearchParams();
  const dictionary = useRequiredDictionary();
  const lemmaId: number | undefined = parseEntryId(lemmaSegment);

  return (
    <Frame>
      {dictionary.status !== "ready" ? (
        <LoadState status={dictionary.status} onRetry={dictionary.retry} />
      ) : lemmaId === undefined ||
        dictionary.data.lemmas[lemmaId] === undefined ? (
        <EntryNotFound />
      ) : (
        <WordView
          data={dictionary.data}
          lemmaId={lemmaId}
          searchText={parameters.get("q") ?? ""}
        />
      )}
    </Frame>
  );
}
