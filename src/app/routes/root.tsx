import { useParams, useSearchParams } from "react-router";
import { EntryScreen } from "@/components/entry-screen";
import { parseEntryId } from "./entry-paths";

/**
 * the root screen at `/root/:rootId`. `word` is the word the user came from, which is highlighted and, on wide screens, stays on the left.
 * @returns the screen
 */
export function RootScreen(): React.JSX.Element {
  const { rootId: rootSegment } = useParams();
  const [parameters] = useSearchParams();
  const rootId: number | undefined = parseEntryId(rootSegment);
  const lemmaId: number | undefined = parseEntryId(
    parameters.get("word") ?? undefined,
  );
  return (
    <EntryScreen
      target={
        rootId === undefined
          ? undefined
          : {
              kind: "root",
              rootId,
              ...(lemmaId === undefined ? {} : { lemmaId }),
            }
      }
      searchText={parameters.get("q") ?? ""}
    />
  );
}
