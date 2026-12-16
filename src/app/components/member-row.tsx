import type { ReactNode } from "react";
import { wordPath } from "@/routes/paths";
import type { WideTab } from "../../lib/navigation-direction";
import type { DictionaryData, Lemma } from "../../lib/schema";
import { plainGloss } from "../../lib/split-glosses";
import { ResultRow } from "./result-row";

type MemberRowProps = {
  data: DictionaryData;
  lemmaId: number;
  searchText: string;
  /** the word the user came from, which is highlighted */
  currentLemmaId?: number;
  /** on wide screens, the tab that stays open when the word is picked */
  keepTab?: WideTab;
  /** gives the line under the gloss for the word, such as its pattern or root */
  subtitle: (lemma: Lemma) => ReactNode;
};

/**
 * one word in a root's or a pattern's list. it opens the word, keeping the tab open on wide screens.
 * @param props the row props
 * @param props.data the dictionary
 * @param props.lemmaId the word
 * @param props.searchText what was searched
 * @param props.currentLemmaId the word to highlight
 * @param props.keepTab the tab to keep open (wide screens)
 * @param props.subtitle gives the line under the gloss
 * @returns the row, or null when the id is not a word
 */
export function MemberRow({
  data,
  lemmaId,
  searchText,
  currentLemmaId,
  keepTab,
  subtitle,
}: MemberRowProps): React.JSX.Element | null {
  const lemma = data.lemmas[lemmaId];
  if (lemma === undefined) {
    return null;
  }
  return (
    <ResultRow
      to={wordPath(lemmaId, searchText, keepTab)}
      title={plainGloss(lemma.glosses) ?? lemma.headword}
      transliteration={lemma.transliteration}
      subtitle={[subtitle(lemma)]}
      arabic={lemma.headword}
      current={lemmaId === currentLemmaId}
      // on narrow screens the word opens in place of this view, so it slides back to the start of the strip
      direction={keepTab === undefined ? "back" : undefined}
    />
  );
}
