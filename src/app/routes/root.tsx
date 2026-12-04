import { useParams, useSearchParams } from "react-router";
import { EntryNotFound } from "@/components/entry-not-found";
import { Frame } from "@/components/frame";
import { LoadState } from "@/components/load-state";
import { RootView } from "@/components/root-view";
import { useRequiredDictionary } from "@/data/dictionary-provider";
import { parseEntryId } from "./entry-paths";

/**
 * the root screen at `/root/:rootId`. `word` in the address is the word the user came from, which is highlighted in the list.
 * @returns the screen
 */
export function RootScreen(): React.JSX.Element {
  const { rootId: rootSegment } = useParams();
  const [parameters] = useSearchParams();
  const dictionary = useRequiredDictionary();
  const rootId: number | undefined = parseEntryId(rootSegment);

  return (
    <Frame>
      {dictionary.status !== "ready" ? (
        <LoadState status={dictionary.status} onRetry={dictionary.retry} />
      ) : rootId === undefined ||
        dictionary.data.roots[rootId] === undefined ? (
        <EntryNotFound />
      ) : (
        <RootView
          data={dictionary.data}
          rootId={rootId}
          searchText={parameters.get("q") ?? ""}
          currentLemmaId={parseEntryId(parameters.get("word") ?? undefined)}
        />
      )}
    </Frame>
  );
}
