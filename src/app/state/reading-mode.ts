import { stripHarakat } from "../../lib/arabic/strip-harakat";

/** the three reading modes, in the order the button cycles through them */
export const READING_MODES = ["full", "vowels", "bare"] as const;

export type ReadingMode = (typeof READING_MODES)[number];

/** how each reading mode is named on the button */
export const READING_MODE_LABELS: Record<ReadingMode, string> = {
  full: "Full",
  vowels: "Vowels",
  bare: "Bare",
};

/** local storage key for the reading mode */
export const READING_MODE_STORAGE_KEY = "rhizai-reading-mode";

/** the mode to use when nothing valid is stored */
export const DEFAULT_READING_MODE: ReadingMode = "full";

/**
 * narrows stored text to a reading mode.
 * @param value text from storage, or null
 * @returns the mode, or the default when the text is missing or not a mode
 */
export function parseReadingMode(value: string | null): ReadingMode {
  return READING_MODES.find((mode) => mode === value) ?? DEFAULT_READING_MODE;
}

/**
 * finds the mode after this one, going full, vowels, bare, then back to full.
 * @param mode the current mode
 * @returns the next mode
 */
export function nextReadingMode(mode: ReadingMode): ReadingMode {
  const index: number = READING_MODES.indexOf(mode);
  return (
    READING_MODES[(index + 1) % READING_MODES.length] ?? DEFAULT_READING_MODE
  );
}

/**
 * says whether harakat are shown in a mode.
 * @param mode the reading mode
 * @returns true for full and vowels
 */
export function showsHarakat(mode: ReadingMode): boolean {
  return mode !== "bare";
}

/**
 * says whether transliteration is shown in a mode.
 * @param mode the reading mode
 * @returns true for full only
 */
export function showsTransliteration(mode: ReadingMode): boolean {
  return mode === "full";
}

/**
 * gives arabic text the way a reading mode shows it: with its harakat in full and vowels, without them in bare.
 * the same rule is used to draw arabic and to copy it, so what is copied is what is on screen.
 * @param text arabic text, vowelled or not
 * @param mode the reading mode
 * @returns the text as the mode shows it
 */
export function arabicForMode(text: string, mode: ReadingMode): string {
  return showsHarakat(mode) ? text : stripHarakat(text);
}
