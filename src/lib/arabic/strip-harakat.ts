/** harakat (fathatan to sukun, plus the superscript alef) and tatweel */
const HARAKAT_AND_TATWEEL: RegExp = /[ً-ْٰـ]/g;

/**
 * removes harakat and tatweel for the bare reading mode. letters and hamza
 * forms are kept as they are, so unlike `normalise` this is for display, not matching.
 * @param text arabic text, with or without harakat
 * @returns the same text in plain script
 */
export function stripHarakat(text: string): string {
  return text.replace(HARAKAT_AND_TATWEEL, "");
}
