import { describe, expect, it } from "vitest";
import { orderRootMembers } from "./root-members";
import type { DictionaryData, Lemma } from "./schema";

/**
 * a dictionary holding only the given words.
 * @param lemmas the words, whose ids are their positions
 * @returns the dictionary
 */
function dictionaryOf(lemmas: Lemma[]): DictionaryData {
  return { lemmas, roots: [], patterns: [], labels: [], forms: {} };
}

/**
 * a word for the tests.
 * @param headword the Arabic
 * @param partOfSpeech noun, verb and so on
 * @param glosses the glosses
 * @param patternId the pattern, when it has one
 * @returns the word
 */
function word(
  headword: string,
  partOfSpeech: string,
  glosses: string[],
  patternId?: number,
): Lemma {
  return {
    headword,
    partOfSpeech,
    glosses,
    ...(patternId === undefined ? {} : { patternId }),
  };
}

describe("orderRootMembers", () => {
  it("lists words with a plain meaning before words that only point at another", () => {
    const data = dictionaryOf([
      word("كِتَابَة", "noun", ["verbal noun of كَتَبَ (kataba) (form I)"]),
      word("مَكْتَبَة", "noun", ["library"]),
    ]);
    expect(orderRootMembers(data, [0, 1])).toEqual([1, 0]);
  });

  it("treats a word with a note first and a meaning later as having a meaning", () => {
    const data = dictionaryOf([
      word("كَتْب", "noun", ["verbal noun of كَتَبَ (kataba)"]),
      word("كِتَاب", "noun", ["verbal noun of كَتَبَ (kataba)", "book"]),
    ]);
    expect(orderRootMembers(data, [0, 1])).toEqual([1, 0]);
  });

  it("puts the basic verb first, then other words, then the other verbs by form", () => {
    const data = dictionaryOf([
      word("اِسْتَكْتَبَ", "verb", ["to ask to write"], 8),
      word("كَاتِب", "noun", ["writer"], 9),
      word("كَتَّبَ", "verb", ["to cause to write"], 1),
      word("مَكْتَبَة", "noun", ["library"]),
      word("كَتَبَ", "verb", ["to write"], 0),
    ]);
    expect(orderRootMembers(data, [0, 1, 2, 3, 4])).toEqual([4, 1, 3, 2, 0]);
  });

  it("puts a verb with no pattern after the verbs that have one", () => {
    const data = dictionaryOf([
      word("كَتَبَ", "verb", ["to write"], 0),
      word("أَكْتَبَ", "verb", ["to dictate"]),
      word("كَتَّبَ", "verb", ["to cause to write"], 1),
    ]);
    expect(orderRootMembers(data, [1, 2, 0])).toEqual([0, 2, 1]);
  });

  it("keeps the data's order for words that rank the same", () => {
    const data = dictionaryOf([
      word("مَكْتَب", "noun", ["office"]),
      word("كِتَاب", "noun", ["book"]),
      word("كُتُب", "noun", ["books"]),
    ]);
    expect(orderRootMembers(data, [2, 0, 1])).toEqual([2, 0, 1]);
  });

  it("works for a root with no verb", () => {
    const data = dictionaryOf([
      word("كِتَاب", "noun", ["book"]),
      word("مَكْتَبَة", "noun", ["library"]),
    ]);
    expect(orderRootMembers(data, [0, 1])).toEqual([0, 1]);
  });

  it("keeps a basic verb that only has a note behind the words with meanings", () => {
    const data = dictionaryOf([
      word("كَتَبَ", "verb", ["alternative form of x"]),
      word("كِتَاب", "noun", ["book"]),
    ]);
    expect(orderRootMembers(data, [0, 1])).toEqual([1, 0]);
  });

  it("returns an empty list for no words, and does not change the one it is given", () => {
    const data = dictionaryOf([word("كِتَاب", "noun", ["book"])]);
    expect(orderRootMembers(data, [])).toEqual([]);
    const given: number[] = [0];
    orderRootMembers(data, given);
    expect(given).toEqual([0]);
  });
});
