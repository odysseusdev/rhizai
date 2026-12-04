import { describe, expect, it } from "vitest";
import { FIXTURE_DICTIONARY } from "./fixture-dictionary";
import { resolveEntry } from "./resolve-entry";

const data = FIXTURE_DICTIONARY;

describe("resolveEntry for a word", () => {
  it("offers the root and pattern, and opens the root tab", () => {
    expect(resolveEntry(data, { kind: "word", lemmaId: 2 })).toEqual({
      view: "word",
      leftLemmaId: 2,
      strip: { lemmaId: 2, rootId: 0, patternId: 2 },
      tabs: { rootId: 0, patternId: 2, active: "root" },
    });
  });

  it("opens the tab asked for when it applies", () => {
    expect(
      resolveEntry(data, { kind: "word", lemmaId: 2, tab: "pattern" })?.tabs
        .active,
    ).toBe("pattern");
  });

  it("falls back to the root when the tab asked for does not apply", () => {
    // كِتَاب has a root and no pattern
    expect(
      resolveEntry(data, { kind: "word", lemmaId: 3, tab: "pattern" })?.tabs
        .active,
    ).toBe("root");
  });

  it("has no tab for a word with neither", () => {
    const entry = resolveEntry(data, { kind: "word", lemmaId: 5 });
    expect(entry?.tabs.active).toBeUndefined();
    expect(entry?.strip).toEqual({
      lemmaId: 5,
      rootId: undefined,
      patternId: undefined,
    });
  });

  it("is undefined for a word that does not exist", () => {
    expect(resolveEntry(data, { kind: "word", lemmaId: 99 })).toBeUndefined();
  });
});

describe("resolveEntry for a root", () => {
  it("opens on the base word when no word was picked", () => {
    const entry = resolveEntry(data, { kind: "root", rootId: 0 });
    expect(entry?.view).toBe("root");
    expect(entry?.leftLemmaId).toBe(0);
    // no word was picked, so a narrow strip has only the root
    expect(entry?.strip).toEqual({
      lemmaId: undefined,
      rootId: 0,
      patternId: undefined,
    });
    expect(entry?.tabs).toEqual({ rootId: 0, patternId: 0, active: "root" });
  });

  it("keeps the word that was picked, and its pattern", () => {
    const entry = resolveEntry(data, { kind: "root", rootId: 0, lemmaId: 2 });
    expect(entry?.leftLemmaId).toBe(2);
    expect(entry?.strip).toEqual({ lemmaId: 2, rootId: 0, patternId: 2 });
  });

  it("ignores a picked word that is not in the root", () => {
    const entry = resolveEntry(data, { kind: "root", rootId: 0, lemmaId: 6 });
    expect(entry?.leftLemmaId).toBe(0);
    expect(entry?.strip.lemmaId).toBeUndefined();
  });

  it("is undefined for a root that does not exist", () => {
    expect(resolveEntry(data, { kind: "root", rootId: 99 })).toBeUndefined();
  });
});

describe("resolveEntry for a pattern", () => {
  it("opens on the first example when no word was picked", () => {
    const entry = resolveEntry(data, { kind: "pattern", patternId: 2 });
    expect(entry?.view).toBe("pattern");
    expect(entry?.leftLemmaId).toBe(2);
    expect(entry?.tabs).toEqual({ rootId: 0, patternId: 2, active: "pattern" });
    expect(entry?.strip.lemmaId).toBeUndefined();
  });

  it("keeps a picked example and gives its root to the strip", () => {
    const entry = resolveEntry(data, {
      kind: "pattern",
      patternId: 2,
      lemmaId: 7,
    });
    expect(entry?.leftLemmaId).toBe(7);
    expect(entry?.strip).toEqual({ lemmaId: 7, rootId: 1, patternId: 2 });
  });

  it("ignores a picked word that does not use the pattern", () => {
    const entry = resolveEntry(data, {
      kind: "pattern",
      patternId: 2,
      lemmaId: 0,
    });
    expect(entry?.leftLemmaId).toBe(2);
    expect(entry?.strip.lemmaId).toBeUndefined();
  });

  it("is undefined for a pattern that does not exist", () => {
    expect(
      resolveEntry(data, { kind: "pattern", patternId: 99 }),
    ).toBeUndefined();
  });
});
