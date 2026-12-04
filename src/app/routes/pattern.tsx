import { useParams, useSearchParams } from "react-router";
import { EntryScreen } from "@/components/entry-screen";
import { parseEntryId } from "./entry-paths";

/**
 * the pattern screen at `/pattern/:patternId`. `word` is the word the user came from.
 * @returns the screen
 */
export function PatternScreen(): React.JSX.Element {
  const { patternId: patternSegment } = useParams();
  const [parameters] = useSearchParams();
  const patternId: number | undefined = parseEntryId(patternSegment);
  const lemmaId: number | undefined = parseEntryId(
    parameters.get("word") ?? undefined,
  );
  return (
    <EntryScreen
      target={
        patternId === undefined
          ? undefined
          : {
              kind: "pattern",
              patternId,
              ...(lemmaId === undefined ? {} : { lemmaId }),
            }
      }
      searchText={parameters.get("q") ?? ""}
    />
  );
}
