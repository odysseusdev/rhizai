import { describe, expect, test } from "vitest";
import {
  arabicForMode,
  DEFAULT_READING_MODE,
  nextReadingMode,
  parseReadingMode,
  READING_MODES,
  showsHarakat,
  showsTransliteration,
} from "./reading-mode";

describe("reading mode", () => {
  test("cycles full, vowels, bare, then back to full", () => {
    expect(nextReadingMode("full")).toBe("vowels");
    expect(nextReadingMode("vowels")).toBe("bare");
    expect(nextReadingMode("bare")).toBe("full");
  });

  test("parses every mode and falls back to full otherwise", () => {
    for (const mode of READING_MODES) {
      expect(parseReadingMode(mode)).toBe(mode);
    }
    expect(parseReadingMode(null)).toBe(DEFAULT_READING_MODE);
    expect(parseReadingMode("sparkly")).toBe("full");
  });

  test("harakat show in full and vowels, transliteration in full only", () => {
    expect(showsHarakat("full")).toBe(true);
    expect(showsHarakat("vowels")).toBe(true);
    expect(showsHarakat("bare")).toBe(false);
    expect(showsTransliteration("full")).toBe(true);
    expect(showsTransliteration("vowels")).toBe(false);
    expect(showsTransliteration("bare")).toBe(false);
  });

  test("gives arabic as each mode shows it", () => {
    expect(arabicForMode("كَتَبَ", "full")).toBe("كَتَبَ");
    expect(arabicForMode("كَتَبَ", "vowels")).toBe("كَتَبَ");
    expect(arabicForMode("كَتَبَ", "bare")).toBe("كتب");
    expect(arabicForMode("كتب", "bare")).toBe("كتب");
  });
});
