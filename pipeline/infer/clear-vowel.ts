import type { ExtractedLemma } from "../extract/lemmas";
import { HAMZA_SEATS } from "../patterns/letters";
import type { InferenceMethod } from "./registry";
import { readFormTag, readVerbStem } from "./verb-forms";

/** the method name recorded as `rootSource` */
export const CLEAR_VOWEL_METHOD_NAME: string = "clear-vowel";

/** damma and kasra, the short vowels written before a long ū and ī */
const DAMMA: string = "ُ";
const KASRA: string = "ِ";

/** an alef or alef maqsura in the past stem, which hides the weak root letter */
const HIDDEN_WEAK_LETTER: RegExp = /[اى]/;

/** any mark that is not a letter: harakat, shadda, dagger alef, tatweel */
const MARK: RegExp = /[ً-ٰٟـ]/;

/** a letter of a vocalised word with the marks written between it and the letter before it */
type MarkedLetter = { character: string; marksBefore: string };

/**
 * splits a vocalised word into letters, keeping the marks that sit just before each letter.
 * the marks of the previous letter come after it in the text, so they are the ones before the next letter.
 * @param vocalised the word with harakat
 * @returns the letters in order
 */
function toMarkedLetters(vocalised: string): MarkedLetter[] {
  const letters: MarkedLetter[] = [];
  let pendingMarks = "";
  for (const character of vocalised) {
    if (MARK.test(character)) {
      pendingMarks += character;
    } else {
      letters.push({
        character,
        marksBefore: letters.length === 0 ? "" : pendingMarks,
      });
      pendingMarks = "";
    }
  }
  return letters;
}

/**
 * reads the weak root letter off the non-past form when its vowel is clear.
 * a و after a damma (ū) is waw, a ي after a kasra (ī) is yeh, as in `يَقُولُ` and `يَبِيعُ`.
 * an alef or alef maqsura in the non-past (`يَخَافُ`, `يَرْضَى`) is not clear, so it gives nothing.
 * only form I verbs are read, since the vowel pattern is the one that varies there.
 * @param lemma the lemma
 * @returns the root, or null when the verb has no single hidden letter, no non-past row, or no clear vowel
 */
export function inferClearVowelRoot(lemma: ExtractedLemma): string | null {
  if (readFormTag(lemma) !== "form-i") {
    return null;
  }
  const stem: string[] | null = readVerbStem(lemma);
  const nonPast = lemma.entry.forms.find(
    (form) => form.tags.length === 1 && form.tags[0] === "non-past",
  );
  if (stem === null || nonPast === undefined) {
    return null;
  }
  const hiddenSlots: number[] = stem.flatMap((letter, slot) =>
    HIDDEN_WEAK_LETTER.test(letter) ? [slot] : [],
  );
  const [slot] = hiddenSlots;
  // the first letter of the non-past is the person prefix (ي)
  const nonPastStem: MarkedLetter[] = toMarkedLetters(nonPast.form).slice(1);
  if (
    hiddenSlots.length !== 1 ||
    slot === undefined ||
    nonPastStem.length !== 3
  ) {
    return null;
  }
  const letters: string[] = nonPastStem.map((letter) =>
    HAMZA_SEATS.test(letter.character) ? "ء" : letter.character,
  );
  const weak: MarkedLetter | undefined = nonPastStem[slot];
  const others: boolean = stem.every(
    (letter, at) => at === slot || letter === letters[at],
  );
  if (weak === undefined || !others) {
    return null;
  }
  let fill: string | null = null;
  if (weak.character === "و" && weak.marksBefore.includes(DAMMA)) {
    fill = "و";
  } else if (weak.character === "ي" && weak.marksBefore.includes(KASRA)) {
    fill = "ي";
  }
  return fill === null
    ? null
    : stem.map((letter, at) => (at === slot ? fill : letter)).join(" ");
}

/** the clear-vowel rule as a registry method, scored on its own and only enabled if it clears 95% */
export const clearVowelMethod: InferenceMethod = {
  name: CLEAR_VOWEL_METHOD_NAME,
  bar: 0.95,
  run: (lemma) => inferClearVowelRoot(lemma),
};
