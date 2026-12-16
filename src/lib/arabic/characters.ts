// arabic character classes shared by the build and the app. written as \u escapes, since combining marks
// cannot be told apart on screen and do not show at all inside a character class.

/** harakat and the other combining marks (fathatan to wavy hamza below), the superscript (dagger) alef, and tatweel */
const MARK_RANGE: string = "\\u064B-\\u065F\\u0670\\u0640";

/** one mark that is not a letter, for testing a single character. shadda and sukun are in it. */
export const ARABIC_MARK: RegExp = new RegExp(`[${MARK_RANGE}]`);

/** every mark that is not a letter, for removing them with `replace` */
export const ARABIC_MARKS: RegExp = new RegExp(`[${MARK_RANGE}]`, "g");

/** a character from the main arabic block, which is how a query is told to be arabic */
export const ARABIC_CHARACTER: RegExp = /[\u0600-\u06FF]/;

/** an alef or alef maqsura in a past stem, which hides a weak root letter */
export const HIDDEN_WEAK_LETTER: RegExp = /[\u0627\u0649]/;
