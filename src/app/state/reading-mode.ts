import { stripHarakat } from "../../lib/arabic/strip-harakat";
import type { StoredSetting } from "./stored-setting";

/** the three reading modes, in the order the button cycles through them */
const READING_MODES = ["full", "vowels", "bare"] as const;

export type ReadingMode = (typeof READING_MODES)[number];

/** the reading mode, named on the button and in settings */
export const READING_MODE_SETTING: StoredSetting<ReadingMode> = {
  key: "rhizai-reading-mode",
  options: READING_MODES,
  labels: { full: "Full", vowels: "Vowels", bare: "Bare" },
  defaultValue: "full",
};

/**
 * finds the mode after this one, going full, vowels, bare, then back to full.
 * @param mode the current mode
 * @returns the next mode
 */
export function nextReadingMode(mode: ReadingMode): ReadingMode {
  const index: number = READING_MODES.indexOf(mode);
  return (
    READING_MODES[(index + 1) % READING_MODES.length] ??
    READING_MODE_SETTING.defaultValue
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
