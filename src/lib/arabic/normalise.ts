import { ARABIC_MARKS } from "./characters";

/**
 * the one arabic normalisation, shared by the build and the app so they cannot drift.
 * ignores harakat and tatweel, folds أ إ آ to ا, ة to ه, and ى to ي.
 * @param text arabic text, with or without harakat
 * @returns the normalised key used for matching
 */
export function normalise(text: string): string {
  return text
    .replace(ARABIC_MARKS, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}
