import { useParams, useSearchParams } from "react-router";
import { EntryScreen } from "@/components/entry-screen";
import type { EntryTarget } from "../../lib/search/resolve-entry";
import { parseEntryId } from "./entry-paths";

type EntryRouteProps = {
  /** which kind of entry the address names */
  kind: EntryTarget["kind"];
};

/**
 * the screen for `/word/:lemmaId`, `/root/:rootId` and `/pattern/:patternId`. it is one component for all three, so going from a root
 * to a word on wide screens keeps the word on the left as it was, with its open rows, and does not remount the whole screen.
 * `q` is what the user searched. `word` is the word a root or pattern was opened from, which on wide screens stays on the left.
 * `tab` is the right-hand tab to keep open on a word.
 * @param props the route props
 * @param props.kind word, root or pattern
 * @returns the screen
 */
export function EntryRoute({ kind }: EntryRouteProps): React.JSX.Element {
  const { lemmaId, rootId, patternId } = useParams();
  const [parameters] = useSearchParams();
  const cameFromLemmaId: number | undefined = parseEntryId(
    parameters.get("word") ?? undefined,
  );
  const cameFrom =
    cameFromLemmaId === undefined ? {} : { lemmaId: cameFromLemmaId };
  const tab: string | null = parameters.get("tab");

  let target: EntryTarget | undefined;
  if (kind === "word") {
    const id: number | undefined = parseEntryId(lemmaId);
    target =
      id === undefined
        ? undefined
        : {
            kind: "word",
            lemmaId: id,
            ...(tab === "root" || tab === "pattern" ? { tab } : {}),
          };
  } else if (kind === "root") {
    const id: number | undefined = parseEntryId(rootId);
    target =
      id === undefined ? undefined : { kind: "root", rootId: id, ...cameFrom };
  } else {
    const id: number | undefined = parseEntryId(patternId);
    target =
      id === undefined
        ? undefined
        : { kind: "pattern", patternId: id, ...cameFrom };
  }
  return <EntryScreen target={target} searchText={parameters.get("q") ?? ""} />;
}
