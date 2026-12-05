import { describe, expect, test } from "vitest";
import {
  ARABIC_FONTS,
  ARABIC_SIZES,
  DEFAULT_ARABIC_FONT,
  DEFAULT_ARABIC_SIZE,
  parseArabicFont,
  parseArabicSize,
} from "./arabic-display";

describe("arabic display choices", () => {
  test("every face parses, and anything else falls back to noto", () => {
    for (const font of ARABIC_FONTS) {
      expect(parseArabicFont(font)).toBe(font);
    }
    expect(parseArabicFont(null)).toBe(DEFAULT_ARABIC_FONT);
    expect(parseArabicFont("comic")).toBe("noto");
  });

  test("every size parses, and anything else falls back to standard", () => {
    for (const size of ARABIC_SIZES) {
      expect(parseArabicSize(size)).toBe(size);
    }
    expect(parseArabicSize(null)).toBe(DEFAULT_ARABIC_SIZE);
    expect(parseArabicSize("huge")).toBe("standard");
  });

  test("the sizes are listed smallest first, starting at the default", () => {
    expect(ARABIC_SIZES[0]).toBe(DEFAULT_ARABIC_SIZE);
    expect(ARABIC_SIZES).toEqual(["standard", "large", "larger"]);
  });
});
