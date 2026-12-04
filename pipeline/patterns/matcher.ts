import { HAMZA_SEATS, type Letter, toLetters } from "./letters";
import type { PatternTemplate } from "./templates";

/** spellings that count as the same fixed letter in a template: alef takes any hamza form, hamza any seat */
const FIXED_LETTER_SPELLINGS: Readonly<Record<string, string>> = {
  ا: "اأإآٱ",
  ء: "ءأإؤئ",
};

/** letters that make a root weak or irregular, so noun roots with them are never inferred */
const WEAK_LETTERS: RegExp = /[اىويٱ]/;

/**
 * @param wordLetter a letter of the word
 * @param fixed the fixed letter a template asks for
 * @returns true when the word's letter is that letter in any accepted spelling
 */
function fixedLetterMatches(wordLetter: string, fixed: string): boolean {
  return (FIXED_LETTER_SPELLINGS[fixed] ?? fixed).includes(wordLetter);
}

/**
 * tries one template against a word's letters.
 * @param letters the word's letters
 * @param template the template
 * @returns the three letters in the root slots, or null when the word does not fit
 */
export function matchTemplate(
  letters: readonly Letter[],
  template: PatternTemplate,
): [string, string, string] | null {
  if (letters.length !== template.slots.length) {
    return null;
  }
  const radicals: string[] = [];
  for (const [index, slot] of template.slots.entries()) {
    const letter: Letter | undefined = letters[index];
    if (letter === undefined) {
      return null;
    }
    if (slot.kind === "fixed") {
      if (
        letter.doubled ||
        !fixedLetterMatches(letter.character, slot.character)
      ) {
        return null;
      }
    } else {
      if (letter.doubled !== slot.doubled) {
        return null;
      }
      radicals.push(letter.character);
    }
  }
  const [first, second, third] = radicals;
  return first === undefined || second === undefined || third === undefined
    ? null
    : [first, second, third];
}

/**
 * turns three matched letters into a root, writing every hamza seat as ء.
 * gives nothing when a letter is weak (alef, alef maqsura, waw, yeh) or is not an arabic letter,
 * because noun roots with a weak letter are not inferred.
 * @param radicals the three letters from `matchTemplate`
 * @returns the root with letters separated by spaces, or null
 */
export function toRegularRoot(radicals: readonly string[]): string | null {
  const letters: string[] = radicals.map((letter) =>
    HAMZA_SEATS.test(letter) ? "ء" : letter,
  );
  if (
    letters.some((letter) => WEAK_LETTERS.test(letter) || !/[ء-ي]/.test(letter))
  ) {
    return null;
  }
  return letters.join(" ");
}

/**
 * finds the regular root a word gives under one template.
 * @param vocalisedWord the word with harakat
 * @param template the template to try
 * @returns the root, or null when the word does not fit or the root is not regular
 */
export function rootUnderTemplate(
  vocalisedWord: string,
  template: PatternTemplate,
): string | null {
  const radicals = matchTemplate(toLetters(vocalisedWord), template);
  return radicals === null ? null : toRegularRoot(radicals);
}
