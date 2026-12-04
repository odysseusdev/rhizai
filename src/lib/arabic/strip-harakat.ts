/** harakat and the other combining marks (fathatan to wavy hamza below, plus the superscript alef) and tatweel */
const HARAKAT_AND_TATWEEL: RegExp = /[\u064B-\u065F\u0670\u0640]/g;

/**
 * removes harakat and tatweel for the bare reading mode. letters and hamza
 * forms are kept as they are, so unlike `normalise` this is for display, not matching.
 * @param text arabic text, with or without harakat
 * @returns the same text in plain script
 */
export function stripHarakat(text: string): string {
  return text.replace(HARAKAT_AND_TATWEEL, "");
}
