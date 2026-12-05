import { normalise } from "../arabic/normalise";
import type { DictionaryData } from "../schema";
import { type CliticSplit, cliticSplits, stemFits } from "./clitics";

/** a word reached by taking particles or pronouns off a query */
export type CliticMatch = {
  lemmaId: number;
  /** how the query was read: what was taken off and what was left */
  split: CliticSplit;
  /** whether the stem is the word's own spelling, rather than one of its inflected forms */
  isOwnSpelling: boolean;
  /** whether the stem still starts with the article (`الكتاب`), when a reading that takes it off may also exist */
  leavesArticle: boolean;
};

/** the article, in the normalised spelling */
const ARTICLE = "ال";

/**
 * whether one reading of a word is better than another: its own spelling first, then one that takes the article off.
 * `بالكتاب` is "in the book" far more often than "in the Quran", which is the entry `الكتاب`.
 * @param candidate a reading
 * @param existing the best reading so far
 * @returns true when the candidate should replace the existing one
 */
function isBetter(candidate: CliticMatch, existing: CliticMatch): boolean {
  if (candidate.isOwnSpelling !== existing.isOwnSpelling) {
    return candidate.isOwnSpelling;
  }
  if (candidate.leavesArticle !== existing.leavesArticle) {
    return !candidate.leavesArticle;
  }
  return false;
}

/**
 * finds the words a query is a stem with something attached to. a stem counts only when it is exactly a word's spelling or one of its forms.
 * the stem's kind of word has to fit what was attached (see `stemFits`).
 * each word is reported once, with its best split: one that leaves the word's own spelling, then one that takes the article off, then one that takes off the fewest letters.
 * @param data the dictionary
 * @param key the normalised query
 * @param onlyLemmaId when given, only this word is looked for
 * @returns the matches
 */
export function findCliticMatches(
  data: DictionaryData,
  key: string,
  onlyLemmaId?: number,
): CliticMatch[] {
  const found: Map<number, CliticMatch> = new Map();
  for (const split of cliticSplits(key)) {
    for (const [lemmaId] of data.forms[split.stem] ?? []) {
      if (onlyLemmaId !== undefined && lemmaId !== onlyLemmaId) {
        continue;
      }
      const lemma = data.lemmas[lemmaId];
      if (lemma === undefined || !stemFits(split, lemma.partOfSpeech)) {
        continue;
      }
      const candidate: CliticMatch = {
        lemmaId,
        split,
        isOwnSpelling: normalise(lemma.headword) === split.stem,
        leavesArticle: split.stem.startsWith(ARTICLE),
      };
      const existing: CliticMatch | undefined = found.get(lemmaId);
      // the splits come fewest-letters first, so a later one only wins by being better in another way
      if (existing === undefined || isBetter(candidate, existing)) {
        found.set(lemmaId, candidate);
      }
    }
  }
  return [...found.values()];
}

/**
 * says how a query reaches one word through attached particles or pronouns, for the callout on that word.
 * @param data the dictionary
 * @param key the normalised query
 * @param lemmaId the word being shown
 * @returns the split, or undefined when the query does not reach the word that way
 */
export function findCliticSplitForLemma(
  data: DictionaryData,
  key: string,
  lemmaId: number,
): CliticSplit | undefined {
  return findCliticMatches(data, key, lemmaId)[0]?.split;
}
