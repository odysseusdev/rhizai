import { useParams, useSearchParams } from "react-router";
import { EntryScreen } from "@/components/entry-screen";
import { parseEntryId } from "./entry-paths";

/**
 * the word screen at `/word/:lemmaId`. `q` is what the user searched and `tab` is the right-hand tab to keep open on wide screens.
 * @returns the screen
 */
export function WordScreen(): React.JSX.Element {
  const { lemmaId: lemmaSegment } = useParams();
  const [parameters] = useSearchParams();
  const lemmaId: number | undefined = parseEntryId(lemmaSegment);
  const tab: string | null = parameters.get("tab");
  return (
    <EntryScreen
      target={
        lemmaId === undefined
          ? undefined
          : {
              kind: "word",
              lemmaId,
              ...(tab === "root" || tab === "pattern" ? { tab } : {}),
            }
      }
      searchText={parameters.get("q") ?? ""}
    />
  );
}
