import { describe, expect, test } from "vitest";
import { plainGloss, splitGlosses } from "./split-glosses";

const KITAB: string[] = [
  "verbal noun of كَتَبَ (kataba) (form I)",
  "verbal noun of كَاتَبَ (kātaba) (form III)",
  "book",
];

describe("splitGlosses", () => {
  test("separates meanings from notes and keeps their order", () => {
    expect(splitGlosses(KITAB)).toEqual({
      meanings: ["book"],
      notes: [KITAB[0], KITAB[1]],
    });
  });

  test("treats real definitions that start like a note as meanings", () => {
    expect(
      splitGlosses(["a kind of date", "plural nouns are rare"]).notes,
    ).toEqual([]);
  });

  test("recognises other pointer glosses", () => {
    expect(
      splitGlosses([
        "alternative form of كتاب",
        "active participle of كَتَبَ",
        "Maghreb form of x",
      ]).meanings,
    ).toEqual([]);
  });
});

describe("plainGloss", () => {
  test("is the first meaning, skipping notes", () => {
    expect(plainGloss(KITAB)).toBe("book");
  });

  test("falls back to the first gloss when all are notes", () => {
    expect(plainGloss([KITAB[0] as string])).toBe(KITAB[0]);
  });

  test("is undefined with no glosses", () => {
    expect(plainGloss([])).toBeUndefined();
  });
});
