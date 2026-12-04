/** one letter of a vocalised word, with whether it carries a shadda (doubling mark) */
export type Letter = { character: string; doubled: boolean };

/** the shadda mark, which doubles the letter before it */
const SHADDA: string = "ّ";

/** harakat, dagger alef and tatweel, which are not letters of the skeleton */
const NON_LETTER_MARKS: RegExp = /[ً-ِْ-ٰٟـ]/;

/** hamza written on alef, waw or yeh, which all stand for the root letter hamza */
export const HAMZA_SEATS: RegExp = /[أإآؤئ]/;

/**
 * splits a vocalised word into letters, folding each shadda into the letter before it.
 * @param vocalised the word with harakat
 * @returns its letters in order
 */
export function toLetters(vocalised: string): Letter[] {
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
