import { describe, expect, it } from "vitest";
import type { ExtractedLemma } from "../extract/lemmas";
import { makeVerb } from "../infer/test-helpers";
import { assignPatterns, MAX_EXAMPLES } from "./assign";
import { type CuratedPattern, validateCuratedPatterns } from "./curated";

const CURATED: CuratedPattern[] = validateCuratedPatterns([
  { template: "فَاعِل", nounTemplate: "فاعل", meaning: "the doer" },
  { template: "فَعَّلَ", verbForm: "form-ii", meaning: "make it happen" },
  { template: "فَعَلَ", verbForm: "form-i", meaning: "the basic verb" },
]);

/**
 * @param headword the headword
 * @param rootLetters the root, or undefined for none
 * @param partOfSpeech the part of speech
 * @returns a minimal lemma
 */
function noun(
  headword: string,
  rootLetters?: string,
  partOfSpeech = "noun",
): ExtractedLemma {
  return {
    headword,
    partOfSpeech,
    glosses: ["x"],
    sourceWord: headword,
    entry: {
      word: headword,
      partOfSpeech,
      senses: [],
      forms: [],
      etymologyTemplates: [],
      headTemplates: [],
      sourceLine: 1,
    },
    ...(rootLetters === undefined
      ? {}
      : { rootLetters, rootSource: "explicit" }),
  };
}

describe("assignPatterns", () => {
  it("gives a word with a regular root the curated pattern it matches", () => {
    const { patterns, lemmas } = assignPatterns(
      [noun("كَاتِب", "ك ت ب")],
      CURATED,
    );
    expect(lemmas[0]?.patternId).toBe(0);
    expect(patterns).toEqual([
      { template: "فَاعِل", meaning: "the doer", exampleIds: [0] },
    ]);
  });

  it("gives no pattern to a word with a weak or four-letter root", () => {
    const { lemmas } = assignPatterns(
      [
        // قَائِل fits فاعل by shape, but its root has a weak letter
        noun("قَائِل", "ق و ل"),
        noun("كَاتِب", "ك ت ب ا"),
      ],
      CURATED,
    );
    expect(lemmas.map((lemma) => lemma.patternId)).toEqual([
      undefined,
      undefined,
    ]);
  });

  it("gives no pattern when the pattern's root differs from the lemma's root", () => {
    const { lemmas } = assignPatterns([noun("كَاتِب", "د ر س")], CURATED);
    expect(lemmas[0]?.patternId).toBeUndefined();
  });

  it("gives no pattern to a word that matches an uncurated pattern only", () => {
    // كِتَابَة fits فعالة, which is not in this curated set
    const { patterns, lemmas } = assignPatterns(
      [noun("كِتَابَة", "ك ت ب")],
      CURATED,
    );
    expect(lemmas[0]?.patternId).toBeUndefined();
    expect(patterns).toEqual([]);
  });

  it("uses the vowels to tell a place from a doer, though both fit مفعل", () => {
    const withPlace: CuratedPattern[] = validateCuratedPatterns([
      { template: "مَفْعَل", nounTemplate: "مفعل", meaning: "a place" },
    ]);
    const { lemmas } = assignPatterns(
      [
        noun("مَكْتَب", "ك ت ب"),
        // مُكْتِب is the form IV doer, same letters, different vowels
        noun("مُكْتِب", "ك ت ب"),
      ],
      withPlace,
    );
    expect(lemmas.map((lemma) => lemma.patternId)).toEqual([0, undefined]);
  });

  it("ignores a missing sukun and the ending on the last letter", () => {
    const { lemmas } = assignPatterns(
      [noun("كَاتِبٌ", "ك ت ب"), noun("مَكْتَبٌ", "ك ت ب")],
      validateCuratedPatterns([
        { template: "فَاعِل", nounTemplate: "فاعل", meaning: "the doer" },
        { template: "مَفْعَل", nounTemplate: "مفعل", meaning: "a place" },
      ]),
    );
    expect(lemmas.map((lemma) => lemma.patternId)).toEqual([0, 1]);
  });

  it("gives a word with no root no pattern", () => {
    const { lemmas } = assignPatterns([noun("كَاتِب")], CURATED);
    expect(lemmas[0]?.patternId).toBeUndefined();
  });

  it("records a verb's form as its pattern, whatever its root", () => {
    const { patterns, lemmas } = assignPatterns(
      [
        makeVerb("دَرَّسَ", "form-ii"),
        makeVerb("قَالَ", "form-i"),
        // form IV is not curated here
        makeVerb("أَكْتَبَ", "form-iv"),
      ],
      CURATED,
    );
    expect(lemmas.map((lemma) => lemma.patternId)).toEqual([0, 1, undefined]);
    expect(patterns.map((pattern) => pattern.template)).toEqual(["فَعَّلَ", "فَعَلَ"]);
  });

  it("numbers patterns by position among those in use, in curated order", () => {
    const { patterns, lemmas } = assignPatterns(
      [makeVerb("قَالَ", "form-i"), noun("كَاتِب", "ك ت ب")],
      CURATED,
    );
    // فَاعِل is first in the file and gets 0, فَعَلَ is third but gets 1 since فَعَّلَ is unused
    expect(patterns.map((pattern) => pattern.template)).toEqual([
      "فَاعِل",
      "فَعَلَ",
    ]);
    expect(lemmas.map((lemma) => lemma.patternId)).toEqual([1, 0]);
  });

  it("picks examples across different roots, up to the limit", () => {
    const roots: string[] = [
      "ك ت ب",
      "د ر س",
      "ق ر ب",
      "ن ظ ر",
      "ج ل س",
      "خ ر ج",
      "ش ر ب",
    ];
    const words: ExtractedLemma[] = [
      // a second word on the first root, which must not count as another example
      noun("كَاتِب", "ك ت ب"),
      noun("كَاتِب", "ك ت ب"),
      ...roots.slice(1).map((root) => {
        const [a, b, c] = root.split(" ");
        return noun(`${a}َا${b}ِ${c}`, root);
      }),
    ];
    const { patterns } = assignPatterns(words, CURATED);
    const [pattern] = patterns;
    expect(pattern?.exampleIds).toHaveLength(MAX_EXAMPLES);
    expect(pattern?.exampleIds).toEqual([0, 2, 3, 4, 5]);
  });
});
