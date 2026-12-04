import { describe, expect, it } from "vitest";
import { foldLatin, latinTokens } from "./fold-latin";

describe("foldLatin", () => {
  it("makes kātib and katib the same", () => {
    expect(foldLatin("kātib")).toBe(foldLatin("katib"));
  });

  it("removes dots under letters and ayn and hamza marks", () => {
    expect(foldLatin("ḥabība")).toBe("habiba");
    expect(foldLatin("ʿarabī")).toBe("arabi");
    expect(foldLatin("ʔakala")).toBe("ʔakala".toLowerCase());
  });

  it("ignores case", () => {
    expect(foldLatin("Writer")).toBe("writer");
  });
});

describe("latinTokens", () => {
  it("splits a gloss and drops arabic words and punctuation", () => {
    expect(latinTokens("active participle of كَتَبَ (kataba): writing")).toEqual([
      "active",
      "participle",
      "of",
      "kataba",
      "writing",
    ]);
  });

  it("folds accents inside tokens", () => {
    expect(latinTokens("kātib wa kitāb")).toEqual(["katib", "wa", "kitab"]);
  });

  it("gives nothing for arabic only", () => {
    expect(latinTokens("كتب")).toEqual([]);
  });
});
