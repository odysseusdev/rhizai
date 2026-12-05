/** how closely a word matched the query, best first. lower numbers sort earlier. */
export const MATCH_RANK = {
  /** the query is the word's own spelling */
  exactHeadword: 0,
  /** the query is an inflected form of the word */
  exactForm: 1,
  /** the query is the word's own spelling with particles or pronouns attached */
  attachedHeadword: 2,
  /** the query is another form of the word with particles or pronouns attached */
  attachedForm: 3,
  /** the query is the start of the word's own spelling */
  prefixHeadword: 4,
  /** the query is the start of another form of the word */
  prefixForm: 5,
} as const;

export type MatchRank = (typeof MATCH_RANK)[keyof typeof MATCH_RANK];

/** a word that matched, with what is needed to put it in order */
export type RankedWord = {
  lemmaId: number;
  rank: number;
  /** whether the word was reached with the article still on its stem (attached matches only). a reading that takes the article off comes first. */
  leavesArticle?: boolean;
  /** how many letters were taken off the query to reach the word (attached matches only), so a word that needed less is first */
  stripped?: number;
  /** how long the word's own spelling is, so shorter words come first */
  length: number;
  /** whether the query is exactly this word: its spelling or an inflected form, or its whole meaning or transliteration */
  isExact?: boolean;
};

/**
 * puts words in order: closer matches first, then words that needed fewer letters taken off, then shorter words, then by id so the order never changes between runs.
 * @param left one word
 * @param right another word
 * @returns a negative number when `left` comes first
 */
export function compareRankedWords(
  left: RankedWord,
  right: RankedWord,
): number {
  return (
    left.rank - right.rank ||
    Number(left.leavesArticle ?? false) -
      Number(right.leavesArticle ?? false) ||
    (left.stripped ?? 0) - (right.stripped ?? 0) ||
    left.length - right.length ||
    left.lemmaId - right.lemmaId
  );
}
