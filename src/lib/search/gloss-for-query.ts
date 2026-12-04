import { plainGloss } from "../split-glosses";
import { latinTokens } from "./fold-latin";

/**
 * picks the meaning to show on a result row. when the search was english, that is the first gloss that holds every
 * word typed (the last one as a beginning), so a search for `book` shows "book" and not an earlier meaning that does
 * not say why the word matched. otherwise, or when no single gloss fits, it is the first plain meaning (not a note such as "verbal noun of ...").
 * @param glosses the word's glosses
 * @param query what was searched
 * @returns the gloss to show, or undefined when the word has none
 */
export function glossForQuery(
  glosses: string[],
  query: string,
): string | undefined {
  const queryTokens: string[] = latinTokens(query);
  if (queryTokens.length === 0) {
    return plainGloss(glosses);
  }
  const fitting: string | undefined = glosses.find((gloss) => {
    const glossTokens: string[] = latinTokens(gloss);
    return queryTokens.every((token) =>
      glossTokens.some((word) => word.startsWith(token)),
    );
  });
  return fitting ?? plainGloss(glosses);
}
