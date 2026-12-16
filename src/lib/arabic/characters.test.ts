import { describe, expect, test } from "vitest";
import {
  ARABIC_CHARACTER,
  ARABIC_MARK,
  ARABIC_MARKS,
  HIDDEN_WEAK_LETTER,
} from "./characters";

describe("arabic character classes", () => {
  test("every harakah, shadda, sukun, dagger alef and tatweel is a mark", () => {
    const marks: string[] = [
      "\u064B", // fathatan
      "\u064E", // fatha
      "\u064F", // damma
      "\u0650", // kasra
      "\u0651", // shadda
      "\u0652", // sukun
      "\u065F", // wavy hamza below
      "\u0670", // dagger alef
      "\u0640", // tatweel
    ];
    for (const mark of marks) {
      expect(ARABIC_MARK.test(mark), mark.codePointAt(0)?.toString(16)).toBe(
        true,
      );
    }
  });

  test("letters, hamza and digits are not marks", () => {
    for (const character of ["ك", "ا", "ء", "أ", "ى", "٣"]) {
      expect(ARABIC_MARK.test(character), character).toBe(false);
    }
  });

  test("removes every mark, the same on each call", () => {
    expect("كَتَّبْـ".replace(ARABIC_MARKS, "")).toBe("كتب");
    expect("كِتَابٌ".replace(ARABIC_MARKS, "")).toBe("كتاب");
  });

  test("tells arabic text from latin", () => {
    expect(ARABIC_CHARACTER.test("kitab كتاب")).toBe(true);
    expect(ARABIC_CHARACTER.test("kitāb")).toBe(false);
  });

  test("an alef or alef maqsura hides a weak letter", () => {
    expect(HIDDEN_WEAK_LETTER.test("ا")).toBe(true);
    expect(HIDDEN_WEAK_LETTER.test("ى")).toBe(true);
    expect(HIDDEN_WEAK_LETTER.test("و")).toBe(false);
  });
});
