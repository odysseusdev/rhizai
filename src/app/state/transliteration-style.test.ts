import { describe, expect, it } from "vitest";
import {
  parseTransliterationStyle,
  TRANSLITERATION_STYLES,
} from "./transliteration-style";

describe("parseTransliterationStyle", () => {
  it("accepts both styles", () => {
    for (const style of TRANSLITERATION_STYLES) {
      expect(parseTransliterationStyle(style)).toBe(style);
    }
  });

  it("falls back to scholarly for nothing or an unknown value", () => {
    expect(parseTransliterationStyle(null)).toBe("scholarly");
    expect(parseTransliterationStyle("")).toBe("scholarly");
    expect(parseTransliterationStyle("buckwalter")).toBe("scholarly");
  });
});
