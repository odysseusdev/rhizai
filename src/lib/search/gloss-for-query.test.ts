import { describe, expect, test } from "vitest";
import { glossForQuery } from "./gloss-for-query";

const GLOSSES: string[] = [
  "verbal noun of كَتَبَ (kataba) (form I)",
  "verbal noun of كَاتَبَ (kātaba) (form III)",
  "book",
];

describe("glossForQuery", () => {
  test("shows the gloss that explains an english match", () => {
    expect(glossForQuery(GLOSSES, "book")).toBe("book");
  });

  test("matches the beginning of the last word", () => {
    expect(glossForQuery(GLOSSES, "boo")).toBe("book");
  });

  test("needs every word typed in the one gloss", () => {
    expect(glossForQuery(GLOSSES, "verbal book")).toBe("book");
  });

  test("falls back to the first plain meaning, not a note", () => {
    expect(glossForQuery(GLOSSES, "كتب")).toBe("book");
    expect(glossForQuery(GLOSSES, "kitab")).toBe("book");
  });

  test("returns undefined for a word with no glosses", () => {
    expect(glossForQuery([], "book")).toBeUndefined();
  });
});
