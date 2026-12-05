import { describe, expect, it } from "vitest";
import { linkArabicRun, resolveArabicLink } from "./resolve-arabic-link";
import type { DictionaryData } from "./schema";
import { FIXTURE_DICTIONARY } from "./search/fixture-dictionary";

// fixture: 0 كَتَبَ (verb), 1 كُتُب, 2 كَاتِب, 3 كِتَاب, 4 مَكْتَب, 5 شَاي; forms كتب -> [0, 1], كاتبون -> [2]

/**
 * a dictionary like the fixture with two words that share a spelling.
 * @returns the dictionary
 */
function withHomographs(): DictionaryData {
  const lemma = (headword: string) => ({
    headword,
    partOfSpeech: "noun",
    glosses: ["x"],
    pageTitle: headword,
  });
  return {
    ...FIXTURE_DICTIONARY,
    lemmas: [...FIXTURE_DICTIONARY.lemmas, lemma("عَيْن"), lemma("عَيْن")],
    forms: { ...FIXTURE_DICTIONARY.forms, عين: [[8], [9]] },
  };
}

describe("resolveArabicLink", () => {
  it("opens the one word whose spelling is exactly the text, vowels as written", () => {
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كِتَاب")).toEqual({
      kind: "word",
      lemmaId: 3,
    });
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كَتَبَ")).toEqual({
      kind: "word",
      lemmaId: 0,
    });
  });

  it("opens the one word with that spelling without vowels when the vowels differ", () => {
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كتاب")).toEqual({
      kind: "word",
      lemmaId: 3,
    });
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كَتاب")).toEqual({
      kind: "word",
      lemmaId: 3,
    });
  });

  it("opens the search results when the text is only an inflected form", () => {
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كاتبون")).toEqual({
      kind: "search",
      text: "كاتبون",
    });
  });

  it("opens the search results when several words share the spelling", () => {
    expect(resolveArabicLink(withHomographs(), "عَيْن")).toEqual({
      kind: "search",
      text: "عَيْن",
    });
  });

  it("leaves text the dictionary does not have", () => {
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "ززززز")).toBeUndefined();
  });

  it("leaves a lone letter", () => {
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "ك")).toBeUndefined();
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "ا")).toBeUndefined();
  });

  it("does not link a word to itself", () => {
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كِتَاب", 3)).toBeUndefined();
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كِتَاب", 0)).toEqual({
      kind: "word",
      lemmaId: 3,
    });
  });

  it("does not search for a spelling that only the page's own word has", () => {
    // كاتبون is only a form of word 2
    expect(resolveArabicLink(FIXTURE_DICTIONARY, "كاتبون", 2)).toBeUndefined();
  });
});

describe("linkArabicRun", () => {
  it("returns one piece for a run that resolves as a whole", () => {
    expect(linkArabicRun(FIXTURE_DICTIONARY, "كِتَاب")).toEqual([
      { text: "كِتَاب", target: { kind: "word", lemmaId: 3 } },
    ]);
  });

  it("returns the run plain when it leads nowhere", () => {
    expect(linkArabicRun(FIXTURE_DICTIONARY, "ززززز")).toEqual([
      { text: "ززززز" },
    ]);
    expect(linkArabicRun(FIXTURE_DICTIONARY, "ززززز ططططط")).toEqual([
      { text: "ززززز ططططط" },
    ]);
  });

  it("tries a phrase word by word, keeping the spaces as plain text", () => {
    const pieces = linkArabicRun(FIXTURE_DICTIONARY, "كِتَاب ززززز كَتَبَ");
    expect(pieces.map((piece) => piece.text).join("")).toBe("كِتَاب ززززز كَتَبَ");
    expect(pieces.filter((piece) => piece.target !== undefined)).toEqual([
      { text: "كِتَاب", target: { kind: "word", lemmaId: 3 } },
      { text: "كَتَبَ", target: { kind: "word", lemmaId: 0 } },
    ]);
  });

  it("skips the page's own word inside a phrase", () => {
    const pieces = linkArabicRun(FIXTURE_DICTIONARY, "كِتَاب كَتَبَ", 3);
    expect(pieces.filter((piece) => piece.target !== undefined)).toEqual([
      { text: "كَتَبَ", target: { kind: "word", lemmaId: 0 } },
    ]);
  });
});
