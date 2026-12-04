/** combining marks (macrons, dots under letters) left behind by decomposing, plus the modifier letters used for hamza and ayn */
const IGNORED_MARKS: RegExp = /[̀-ͯʻʼʾʿ'’]/g;

/**
 * folds latin text for matching: lowercase, accents and the hamza and ayn marks removed, so `kātib` and `katib` match.
 * @param text transliteration or english text
 * @returns the folded text
 */
export function foldLatin(text: string): string {
  return text.normalize("NFD").replace(IGNORED_MARKS, "").toLowerCase();
}

/**
 * splits text into folded latin words, dropping anything that is not latin letters or digits (arabic words inside glosses, brackets, punctuation).
 * @param text a gloss, a transliteration or a query
 * @returns the folded words, in order
 */
export function latinTokens(text: string): string[] {
  return foldLatin(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(
      (token) => token !== "" && /^[\p{Script=Latin}\p{N}]+$/u.test(token),
    );
}
