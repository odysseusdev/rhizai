import type { ExtractedLemma } from "../extract/lemmas";
import type { InferenceMethod } from "./registry";

/** the method name recorded as `rootSource` */
export const VERB_FORMS_METHOD_NAME: string = "verb-forms";

/** one letter of a vocalised word, with whether it carries a shadda (doubling mark) */
type Letter = { character: string; doubled: boolean };

/** the shadda mark, which doubles the letter before it */
const SHADDA: string = "ّ";

/** harakat, dagger alef and tatweel, which are not letters of the skeleton */
const NON_LETTER_MARKS: RegExp = /[ً-ِْ-ٰٟـ]/;

/** hamza written on alef, waw or yeh, which all stand for the root letter hamza */
const HAMZA_SEATS: RegExp = /[أإآؤئ]/;

/** alef and alef maqsura in a radical slot could be waw, yeh or hamza, so the form rules cannot say which */
const AMBIGUOUS_RADICALS: RegExp = /[اى]/;

/** matches `form-i` to `form-x` and no quadriliteral form, which has `form-iq` style tags */
const THREE_LETTER_FORM_TAG: RegExp = /^form-(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/;

/** a rule for one verb form: which letter positions are prefix, infix or stem */
type FormRule = {
  /** true when the vocalised past tense has the pattern of the form */
  matches: (letters: readonly Letter[]) => boolean;
  /** positions in the letter list that are not root letters */
  affixPositions: readonly number[];
};

/**
 * @param letters letters of the past tense
 * @param position a position in the list
 * @param allowed the characters allowed at that position
 * @returns true when the letter there is one of the allowed characters
 */
function letterIs(
  letters: readonly Letter[],
  position: number,
  allowed: string,
): boolean {
  const character: string | undefined = letters[position]?.character;
  return character !== undefined && allowed.includes(character);
}

/** the past-tense shape of each form, keyed by the dump's form tag */
const FORM_RULES: Readonly<Record<string, FormRule>> = {
  "form-i": { matches: () => true, affixPositions: [] },
  "form-ii": { matches: () => true, affixPositions: [] },
  "form-iii": {
    matches: (letters) => letters.length === 4 && letterIs(letters, 1, "ا"),
    affixPositions: [1],
  },
  "form-iv": {
    matches: (letters) => letterIs(letters, 0, "أإا"),
    affixPositions: [0],
  },
  "form-v": {
    matches: (letters) => letterIs(letters, 0, "ت"),
    affixPositions: [0],
  },
  "form-vi": {
    matches: (letters) =>
      letters.length === 5 &&
      letterIs(letters, 0, "ت") &&
      letterIs(letters, 2, "ا"),
    affixPositions: [0, 2],
  },
  "form-vii": {
    matches: (letters) =>
      letterIs(letters, 0, "ا") && letterIs(letters, 1, "ن"),
    affixPositions: [0, 1],
  },
  "form-viii": {
    // the infixed ت becomes ط after an emphatic and د after ز or د
    matches: (letters) =>
      letters.length === 5 &&
      letterIs(letters, 0, "ا") &&
      letterIs(letters, 2, "تطد"),
    affixPositions: [0, 2],
  },
  "form-ix": {
    matches: (letters) => letters.length === 4 && letterIs(letters, 0, "ا"),
    affixPositions: [0],
  },
  "form-x": {
    matches: (letters) =>
      letterIs(letters, 0, "ا") &&
      letterIs(letters, 1, "س") &&
      letterIs(letters, 2, "ت"),
    affixPositions: [0, 1, 2],
  },
};

/**
 * splits a vocalised word into letters, folding each shadda into the letter before it.
 * @param vocalised the word with harakat
 * @returns its letters in order
 */
function toLetters(vocalised: string): Letter[] {
  const letters: Letter[] = [];
  for (const character of vocalised) {
    const previous: Letter | undefined = letters.at(-1);
    if (character === SHADDA && previous !== undefined) {
      letters[letters.length - 1] = { ...previous, doubled: true };
    } else if (!NON_LETTER_MARKS.test(character) && character !== SHADDA) {
      letters.push({ character, doubled: false });
    }
  }
  return letters;
}

/**
 * finds which of forms I to X the lemma is, from the tag on its vocalised headword.
 * @param lemma the lemma
 * @returns the tag such as `form-iv`, or null when it is not a three-letter verb form
 */
function readFormTag(lemma: ExtractedLemma): string | null {
  if (lemma.partOfSpeech !== "verb") {
    return null;
  }
  const canonical = lemma.entry.forms.find((form) =>
    form.tags.includes("canonical"),
  );
  return canonical?.tags.find((tag) => THREE_LETTER_FORM_TAG.test(tag)) ?? null;
}

/**
 * works out a verb's root from the shape of its past tense and its form (I to X).
 * answers nothing when the stem has a letter that could be a weak radical (alef, alef maqsura),
 * when the stem is not three letters, or when the shape does not fit the form.
 * @param lemma the lemma
 * @returns the root letters separated by spaces, or null
 */
export function inferVerbFormRoot(lemma: ExtractedLemma): string | null {
  const formTag: string | null = readFormTag(lemma);
  const rule: FormRule | undefined =
    formTag === null ? undefined : FORM_RULES[formTag];
  if (rule === undefined) {
    return null;
  }
  const letters: Letter[] = toLetters(lemma.headword);
  if (!rule.matches(letters)) {
    return null;
  }
  const stem: Letter[] = letters.filter(
    (_letter, position) => !rule.affixPositions.includes(position),
  );
  // a geminate stem (مَدَّ, أَحَبَّ) is written with two letters and a shadda on the last
  const last: Letter | undefined = stem.at(-1);
  const radicals: Letter[] =
    stem.length === 2 && last?.doubled ? [...stem, last] : stem;
  if (radicals.length !== 3) {
    return null;
  }
  const root: string[] = radicals.map((radical) =>
    HAMZA_SEATS.test(radical.character) ? "ء" : radical.character,
  );
  if (
    root.some(
      (letter) => AMBIGUOUS_RADICALS.test(letter) || !/[ء-ي]/.test(letter),
    )
  ) {
    return null;
  }
  return root.join(" ");
}

/** the verb form rules as a registry method, with the bar from the design (95%) */
export const verbFormsMethod: InferenceMethod = {
  name: VERB_FORMS_METHOD_NAME,
  bar: 0.95,
  run: (lemma) => inferVerbFormRoot(lemma),
};
