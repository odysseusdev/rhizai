import { describe, expect, it } from "vitest";
import { buildSearchIndex } from "./build-search-index";
import { FIXTURE_DICTIONARY } from "./fixture-dictionary";

describe("buildSearchIndex", () => {
  const index = buildSearchIndex(FIXTURE_DICTIONARY);

  it("indexes gloss words and folded transliterations", () => {
    expect(index.lemmaTokens.ids.get("writer")).toEqual([2]);
    expect(index.lemmaTokens.ids.get("katib")).toEqual([2]);
  });

  it("indexes root core ideas, and skips roots with none", () => {
    expect(index.rootTokens.ids.get("writing")).toEqual([0]);
    expect(index.rootTokens.sortedTokens).toEqual(["writing"]);
  });

  it("keeps token keys in order", () => {
    const sorted = [...index.lemmaTokens.sortedTokens].sort();
    expect(index.lemmaTokens.sortedTokens).toEqual(sorted);
  });

  it("sorts the form keys when the file was not in order", () => {
    const shuffled = {
      ...FIXTURE_DICTIONARY,
      forms: { ب: [[0]], أ: [[1]], ا: [[2]] } as Record<string, [number][]>,
    };
    const keys = buildSearchIndex(shuffled).formKeys;
    expect(keys).toEqual([...keys].sort());
  });
});
