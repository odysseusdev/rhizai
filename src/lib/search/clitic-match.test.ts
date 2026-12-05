import { describe, expect, it } from "vitest";
import type { DictionaryData } from "../schema";
import { findCliticMatches, findCliticSplitForLemma } from "./clitic-match";
import { FIXTURE_DICTIONARY } from "./fixture-dictionary";

const KITAB = 3;

/**
 * the ids of the words a query reaches.
 * @param key the normalised query
 * @returns the lemma ids
 */
function reached(key: string): number[] {
  return findCliticMatches(FIXTURE_DICTIONARY, key).map(
    (match) => match.lemmaId,
  );
}

describe("findCliticMatches", () => {
  it("reaches كِتَاب from each way of attaching things to it", () => {
    for (const key of ["بالكتاب", "والكتاب", "كتابها", "وكتابهم", "للكتاب"]) {
      expect(reached(key), key).toEqual([KITAB]);
    }
  });

  it("finds a word through one of its inflected forms", () => {
    // كاتبون is a form of كَاتِب (id 2)
    expect(reached("وكاتبون")).toEqual([2]);
  });

  it("reports each word once, with the split that took off the fewest letters", () => {
    const matches = findCliticMatches(FIXTURE_DICTIONARY, "كتابه");
    expect(matches.map((match) => match.lemmaId)).toEqual([KITAB]);
    expect(matches[0]?.split.suffix).toBe("ه");
  });

  it("finds nothing when the stem is not in the dictionary", () => {
    expect(reached("بالخخخ")).toEqual([]);
    expect(reached("وبالكتابخ")).toEqual([]);
  });

  it("can look for one word only", () => {
    expect(findCliticMatches(FIXTURE_DICTIONARY, "وكتبها", 1)).toHaveLength(1);
    expect(findCliticMatches(FIXTURE_DICTIONARY, "وكتبها", 7)).toEqual([]);
  });

  it("puts a hidden ة, ى and long vowel back", () => {
    const data: DictionaryData = {
      ...FIXTURE_DICTIONARY,
      forms: {
        كتابه: [[0]],
        مستشفي: [[1]],
        اب: [[2]],
      },
    };
    const ids = (key: string): number[] =>
      findCliticMatches(data, key).map((match) => match.lemmaId);
    expect(ids("كتابتها")).toEqual([0]);
    expect(ids("مستشفاه")).toEqual([1]);
    expect(ids("ابوه")).toEqual([2]);
  });
});

describe("findCliticSplitForLemma", () => {
  it("says how a query reaches a word", () => {
    const split = findCliticSplitForLemma(FIXTURE_DICTIONARY, "وكتابها", KITAB);
    expect(split).toMatchObject({
      prefix: "و",
      prefixMeaning: "and",
      suffix: "ها",
      suffixMeaning: "her",
      stem: "كتاب",
    });
  });

  it("returns nothing for a word the query does not reach", () => {
    expect(
      findCliticSplitForLemma(FIXTURE_DICTIONARY, "وكتابها", 0),
    ).toBeUndefined();
    expect(
      findCliticSplitForLemma(FIXTURE_DICTIONARY, "كتاب", KITAB),
    ).toBeUndefined();
  });
});

describe("which words a split can reach", () => {
  /**
   * a dictionary with a book (noun), a name for the Quran, a verb and a preposition that share spellings.
   * @returns the dictionary
   */
  function crowdedDictionary(): DictionaryData {
    const lemma = (headword: string, partOfSpeech: string) => ({
      headword,
      partOfSpeech,
      glosses: ["x"],
      pageTitle: headword,
    });
    return {
      ...FIXTURE_DICTIONARY,
      lemmas: [
        lemma("كِتَاب", "noun"),
        lemma("اَلْكِتَاب", "name"),
        lemma("تَابَ", "verb"),
        lemma("لِـ", "prep"),
        lemma("اللَّٰه", "name"),
      ],
      forms: {
        كتاب: [[0]],
        الكتاب: [[1]],
        تاب: [[2]],
        له: [[3]],
        الله: [[4]],
      },
    };
  }

  const ids = (data: DictionaryData, key: string): number[] =>
    findCliticMatches(data, key).map((match) => match.lemmaId);

  it("does not put a verb after a preposition, so كتابها is not like + تَابَ + her", () => {
    expect(ids(crowdedDictionary(), "كتابها")).toEqual([0]);
  });

  it("does not put the article before a preposition, so بالله is not in + the + له", () => {
    expect(ids(crowdedDictionary(), "بالله")).toEqual([4]);
  });

  it("reads بالكتاب as in the book, with the article taken off, rather than as the Quran", () => {
    const matches = findCliticMatches(crowdedDictionary(), "بالكتاب");
    const book = matches.find((match) => match.lemmaId === 0);
    const quran = matches.find((match) => match.lemmaId === 1);
    expect(book?.leavesArticle).toBe(false);
    expect(quran?.leavesArticle).toBe(true);
  });
});
