import { describe, expect, it } from "vitest";
import type { Lemma, Root } from "../src/lib/schema";
import { pickSpotCheckSample, seededRandom } from "./spot-check";

const ROOTS: Root[] = [{ letters: "ك ت ب", memberIds: [] }];

/**
 * @param count how many lemmas
 * @param rootSource their root source
 * @returns lemmas that all point at the first root
 */
function lemmasFrom(count: number, rootSource: string): Lemma[] {
  return Array.from({ length: count }, (_, at) => ({
    headword: `w${at}`,
    partOfSpeech: "noun",
    glosses: ["x"],
    rootId: 0,
    rootSource,
    pageTitle: `w${at}`,
  }));
}

describe("seededRandom", () => {
  it("gives the same numbers for the same seed, in range", () => {
    const first = seededRandom(7);
    const second = seededRandom(7);
    const a = [first(), first(), first()];
    expect(a).toEqual([second(), second(), second()]);
    expect(a.every((value) => value >= 0 && value < 1)).toBe(true);
    expect(seededRandom(8)()).not.toBe(a[0]);
  });
});

describe("pickSpotCheckSample", () => {
  const lemmas: Lemma[] = [
    ...lemmasFrom(30, "verb-forms"),
    ...lemmasFrom(30, "noun-patterns"),
    ...lemmasFrom(30, "explicit"),
    { headword: "none", partOfSpeech: "noun", glosses: ["x"] },
  ];

  it("takes the same number from each inferred method, never explicit or rootless", () => {
    const items = pickSpotCheckSample(lemmas, ROOTS, 5, 1);
    expect(items).toHaveLength(10);
    expect(items.filter((item) => item.method === "verb-forms")).toHaveLength(
      5,
    );
    expect(
      items.filter((item) => item.method === "noun-patterns"),
    ).toHaveLength(5);
    expect(items.some((item) => item.method === "explicit")).toBe(false);
  });

  it("is repeatable for a seed and differs for another", () => {
    const first = pickSpotCheckSample(lemmas, ROOTS, 5, 1);
    expect(pickSpotCheckSample(lemmas, ROOTS, 5, 1)).toEqual(first);
    expect(pickSpotCheckSample(lemmas, ROOTS, 5, 2)).not.toEqual(first);
  });

  it("picks each lemma once and links to its wiktionary page", () => {
    const items = pickSpotCheckSample(lemmas, ROOTS, 5, 1);
    expect(new Set(items.map((item) => item.lemmaId)).size).toBe(items.length);
    expect(items[0]?.url).toMatch(
      /^https:\/\/en\.wiktionary\.org\/wiki\/w\d+$/,
    );
    expect(items[0]?.rootLetters).toBe("ك ت ب");
  });

  it("takes everything when a method has fewer lemmas than asked", () => {
    expect(
      pickSpotCheckSample(lemmasFrom(3, "weak-slot"), ROOTS, 10, 1),
    ).toHaveLength(3);
  });
});
