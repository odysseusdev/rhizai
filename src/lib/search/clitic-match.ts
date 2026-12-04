import { normalise } from "../arabic/normalise";
import type { DictionaryData } from "../schema";
import { type CliticSplit, cliticSplits } from "./clitics";

/** a word reached by taking particles or pronouns off a query */
export type CliticMatch = {
  lemmaId: number;
  /** how the query was read: what was taken off and what was left */
  split: CliticSplit;
  /** whether the stem is the word's own spelling, rather than one of its inflected forms */
  isOwnSpelling: boolean;
};

/**
 * finds the words a query is a stem with something attached to. a stem counts only when it is exactly a word's spelling or one of its forms.
 * each word is reported once, with its best split: one that leaves the word's own spelling, then one that takes off the fewest letters.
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
      const isOwnSpelling: boolean =
        normalise(data.lemmas[lemmaId]?.headword ?? "") === split.stem;
      const existing: CliticMatch | undefined = found.get(lemmaId);
      // the splits come fewest-letters first, so a later one only wins by leaving the word's own spelling
      if (
        existing === undefined ||
        (isOwnSpelling && !existing.isOwnSpelling)
      ) {
        found.set(lemmaId, { lemmaId, split, isOwnSpelling });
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
