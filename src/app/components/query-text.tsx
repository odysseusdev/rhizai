import { ARABIC_CHARACTER } from "../../lib/arabic/characters";
import { Arabic, type ArabicSize } from "./arabic";

type QueryTextProps = {
  /** what was searched */
  query: string;
  /** the arabic size, inline by default for the count line */
  size?: ArabicSize;
};

/**
 * a search as shown to the reader: arabic in the arabic face (so it follows the reading mode), anything else as it was typed.
 * @param props the props
 * @param props.query the query
 * @param props.size the arabic size
 * @returns the query element
 */
export function QueryText({
  query,
  size = "inline",
}: QueryTextProps): React.JSX.Element {
  return ARABIC_CHARACTER.test(query) ? (
    <Arabic size={size}>{query}</Arabic>
  ) : (
    <bdi>{query}</bdi>
  );
}
