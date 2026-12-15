import { describe, expect, it } from "vitest";
import type { DictionaryData, Lemma } from "../schema";
import { baseWordOfRoot } from "./base-word-of-root";
import { buildSearchIndex } from "./build-search-index";
import { FIXTURE_DICTIONARY } from "./fixture-dictionary";
import {
  FILTERED_SEARCH_LIMITS,
  SEARCH_LIMITS,
  searchDictionary,
} from "./search-dictionary";

const INDEX = buildSearchIndex(FIXTURE_DICTIONARY);

/**
 * runs a search on the fixture.
 * @param query what the user typed
 * @returns the results
 */
function search(query: string) {
  return searchDictionary(FIXTURE_DICTIONARY, INDEX, query);
}

/**
 * the headwords of word results, to read a test at a glance.
 * @param query what the user typed
 * @returns the headwords in order
 */
function wordHeadwords(query: string): string[] {
  return search(query).words.map(
    (word) => FIXTURE_DICTIONARY.lemmas[word.lemmaId]?.headword ?? "?",
  );
}

describe("arabic matching", () => {
  it("resolves an inflected form to its base word and keeps the label", () => {
    const results = search("كاتبون");
    expect(wordHeadwords("كاتبون")).toEqual(["كَاتِب"]);
    expect(results.words[0]?.matchedForm).toEqual({
      form: "كاتبون",
      labelId: 0,
    });
  });

  it("returns every candidate for an ambiguous spelling", () => {
    expect(wordHeadwords("كتب")).toEqual(["كَتَبَ", "كُتُب"]);
  });

  it("ignores harakat in the query", () => {
    expect(search("كَاتِب").words).toEqual(search("كاتب").words);
    expect(wordHeadwords("كَاتِب")).toEqual(["كَاتِب"]);
  });

  it("does not call a word's own spelling an inflected form", () => {
    expect(search("كاتب").words[0]?.matchedForm).toBeUndefined();
  });

  it("matches the start of a word, with the exact word first", () => {
    // كاتب is exact, كاتبون is a longer form of the same word, so the word shows once
    expect(wordHeadwords("كات")).toEqual(["كَاتِب"]);
    expect(wordHeadwords("كت")).toEqual(["كَتَبَ", "كُتُب", "كِتَاب"]);
  });

  it("puts an exact match before a start-of-word match", () => {
    // "كتب" exactly matches two words and is the start of nothing else
    const results = search("كتب");
    expect(results.words.map((word) => word.lemmaId)).toEqual([0, 1]);
  });

  it("finds nothing for an unknown word", () => {
    const results = search("ززززز");
    expect(results.words).toEqual([]);
    expect(results.roots).toEqual([]);
    expect(results.wordTotal).toBe(0);
  });
});

describe("english matching", () => {
  it("matches a gloss word", () => {
    expect(wordHeadwords("writer")).toEqual(["كَاتِب"]);
  });

  it("matches the start of the last word while typing", () => {
    expect(wordHeadwords("writ")).toContain("كَاتِب");
  });

  it("matches transliteration without accents", () => {
    expect(wordHeadwords("katib")).toEqual(["كَاتِب"]);
    expect(wordHeadwords("kātib")).toEqual(["كَاتِب"]);
  });

  it("needs every word of the query to match", () => {
    expect(wordHeadwords("to write")).toEqual(["كَتَبَ"]);
    expect(wordHeadwords("to tea")).toEqual([]);
  });

  it("ignores case", () => {
    expect(wordHeadwords("WRITER")).toEqual(["كَاتِب"]);
  });

  it("finds a root by its core idea", () => {
    expect(search("writing").roots).toEqual([{ rootId: 0 }]);
  });

  it("finds nothing for latin text that has no letters", () => {
    expect(search("!!!").words).toEqual([]);
  });
});

describe("exact match", () => {
  it("is set when the query is a word's spelling or an inflected form", () => {
    expect(search("كاتب").exactLemmaId).toBeDefined();
    expect(search("كاتبون").exactLemmaId).toBe(search("كاتب").exactLemmaId);
  });

  it("is set when the query is a whole meaning or transliteration", () => {
    expect(search("writer").exactLemmaId).toBe(search("katib").exactLemmaId);
    expect(search("to write").exactLemmaId).toBeDefined();
  });

  it("is not set for a beginning of a word, or no match", () => {
    expect(search("writ").exactLemmaId).toBeUndefined();
    expect(search("كات").exactLemmaId).toBeUndefined();
    expect(search("zzz").exactLemmaId).toBeUndefined();
  });
});

describe("grouping", () => {
  it("finds a root by its letters", () => {
    expect(search("كتب").roots).toEqual([{ rootId: 0 }]);
    expect(search("ك ت ب").roots).toEqual([{ rootId: 0 }]);
  });

  it("finds a root from the start of its letters", () => {
    expect(search("كت").roots).toEqual([{ rootId: 0 }]);
  });

  it("finds a pattern by its template", () => {
    const results = search("فاعل");
    expect(results.patternsFrom).toBe("query");
    expect(results.patterns).toEqual([{ patternId: 2, exampleLemmaId: 2 }]);
  });

  it("falls back to the patterns of the matched words, each once", () => {
    const results = search("كتب");
    expect(results.patternsFrom).toBe("words");
    expect(results.patterns).toEqual([
      { patternId: 0, exampleLemmaId: 0 },
      { patternId: 1, exampleLemmaId: 1 },
    ]);
  });

  it("skips words with no pattern when taking patterns from words", () => {
    // كتاب and شاي have no pattern
    expect(search("كتاب").patterns).toEqual([]);
    expect(search("شاي").patterns).toEqual([]);
  });

  it("gives totals for every group", () => {
    const results = search("كتب");
    expect([
      results.wordTotal,
      results.rootTotal,
      results.patternTotal,
    ]).toEqual([2, 1, 2]);
  });
});

describe("empty and limits", () => {
  it("returns nothing for an empty or blank query", () => {
    expect(search("").words).toEqual([]);
    expect(search("   ").wordTotal).toBe(0);
  });

  it("caps each group but counts everything", () => {
    const manyLemmas = Array.from({ length: 80 }, (_unused, position) => ({
      headword: `كَتَب${"ا".repeat(position)}`,
      partOfSpeech: "noun",
      glosses: [`thing ${position}`],
    }));
    const forms: Record<string, [number][]> = {};
    manyLemmas.forEach((lemma, lemmaId) => {
      forms[lemma.headword.replace(/َ/g, "")] = [[lemmaId]];
    });
    const data = {
      ...FIXTURE_DICTIONARY,
      lemmas: manyLemmas,
      forms: Object.fromEntries(Object.entries(forms).sort()),
    };
    const results = searchDictionary(data, buildSearchIndex(data), "كتب");
    expect(results.words).toHaveLength(SEARCH_LIMITS.words);
    expect(results.wordTotal).toBe(80);
    // the shortest spelling, which is the exact match, comes first
    expect(results.words[0]?.lemmaId).toBe(0);
  });
});

describe("baseWordOfRoot", () => {
  it("picks the shortest verb, not the first member", () => {
    // members are listed [مكتب, كتاب, كاتب, كتب, كتب], and the verb is كَتَبَ
    expect(baseWordOfRoot(FIXTURE_DICTIONARY, 0)).toBe(0);
    expect(baseWordOfRoot(FIXTURE_DICTIONARY, 1)).toBe(6);
  });

  it("falls back to the first member when there is no verb", () => {
    const data = {
      ...FIXTURE_DICTIONARY,
      roots: [{ letters: "ك ت ب", memberIds: [4, 3] }],
    };
    expect(baseWordOfRoot(data, 0)).toBe(4);
  });

  it("gives nothing for an unknown root", () => {
    expect(baseWordOfRoot(FIXTURE_DICTIONARY, 99)).toBeUndefined();
  });
});

describe("attached particles and pronouns", () => {
  it("finds كِتَاب from a particle or a pronoun attached to it", () => {
    for (const query of ["بالكتاب", "والكتاب", "كتابها", "وكتابهم"]) {
      expect(wordHeadwords(query), query).toEqual(["كِتَاب"]);
    }
  });

  it("is the same with harakat typed", () => {
    expect(wordHeadwords("بِالكِتَابِ")).toEqual(wordHeadwords("بالكتاب"));
  });

  it("is never the exact match, so no entry opens on its own", () => {
    const results = search("بالكتاب");
    expect(results.exactLemmaId).toBeUndefined();
    expect(results.words).toHaveLength(1);
  });

  it("does not take apart a query that is a word or a form", () => {
    const data: DictionaryData = {
      ...FIXTURE_DICTIONARY,
      lemmas: [
        ...FIXTURE_DICTIONARY.lemmas,
        {
          headword: "تَاب",
          partOfSpeech: "verb",
          glosses: ["to repent"],
          pageTitle: "تاب",
        },
      ],
      forms: {
        ...FIXTURE_DICTIONARY.forms,
        تاب: [[FIXTURE_DICTIONARY.lemmas.length]],
      },
    };
    const results = searchDictionary(data, buildSearchIndex(data), "كتاب");
    expect(
      results.words.map((word) => data.lemmas[word.lemmaId]?.headword),
    ).toEqual(["كِتَاب"]);
  });

  it("finds nothing for letters whose stem is not a word", () => {
    expect(search("بالخخخ").words).toEqual([]);
  });

  it("does not look at a half-typed stem", () => {
    expect(search("والكتا").words).toEqual([]);
  });

  it("ranks an attached match above a start-of-word match", () => {
    const data: DictionaryData = {
      ...FIXTURE_DICTIONARY,
      lemmas: [
        ...FIXTURE_DICTIONARY.lemmas,
        {
          headword: "بالكتابات",
          partOfSpeech: "noun",
          glosses: ["x"],
          pageTitle: "x",
        },
      ],
      forms: {
        ...FIXTURE_DICTIONARY.forms,
        بالكتابات: [[FIXTURE_DICTIONARY.lemmas.length]],
      },
    };
    const results = searchDictionary(data, buildSearchIndex(data), "بالكتاب");
    expect(
      results.words.map((word) => data.lemmas[word.lemmaId]?.headword),
    ).toEqual(["كِتَاب", "بالكتابات"]);
  });
});

describe("filtered search", () => {
  /**
   * a dictionary with 80 words that all match `كتب`. the first ten have one pattern and the rest another, so the
   * first five words show one pattern and the best thirty show both.
   * @returns the dictionary
   */
  function manyWordsData(): DictionaryData {
    const lemmas: Lemma[] = Array.from(
      { length: 80 },
      (_unused: unknown, position: number): Lemma => ({
        headword: `كَتَب${"ا".repeat(position)}`,
        partOfSpeech: "noun",
        glosses: [`thing ${position}`],
        patternId: position < 10 ? 0 : 1,
      }),
    );
    const forms: Record<string, [number][]> = {};
    lemmas.forEach((lemma, lemmaId) => {
      forms[lemma.headword.replace(/َ/g, "")] = [[lemmaId]];
    });
    return {
      ...FIXTURE_DICTIONARY,
      lemmas,
      patterns: FIXTURE_DICTIONARY.patterns.slice(0, 2),
      forms: Object.fromEntries(Object.entries(forms).sort()),
    };
  }

  it("lists a few of each group by default", () => {
    const data = manyWordsData();
    const results = searchDictionary(data, buildSearchIndex(data), "كتب");
    expect(results.words).toHaveLength(5);
    expect(results.wordTotal).toBe(80);
  });

  it("lists more words when the words group is picked, in the same order", () => {
    const data = manyWordsData();
    const index = buildSearchIndex(data);
    const all = searchDictionary(data, index, "كتب");
    const picked = searchDictionary(data, index, "كتب", "words");
    expect(picked.words).toHaveLength(80);
    expect(picked.words.length).toBeLessThanOrEqual(
      FILTERED_SEARCH_LIMITS.words,
    );
    expect(picked.words.slice(0, all.words.length)).toEqual(all.words);
  });

  it("lists more roots when the roots group is picked", () => {
    const roots = Array.from(
      { length: 12 },
      (_unused: unknown, position: number) => ({
        letters: `ك ت ب ${position}`,
        memberIds: [0],
        gloss: "writing things",
      }),
    );
    const data: DictionaryData = { ...FIXTURE_DICTIONARY, roots };
    const index = buildSearchIndex(data);
    expect(searchDictionary(data, index, "writing").roots).toHaveLength(5);
    const picked = searchDictionary(data, index, "writing", "roots");
    expect(picked.roots).toHaveLength(12);
    expect(picked.rootTotal).toBe(12);
  });

  it("still caps a picked list, and counts everything found", () => {
    const lemmas: Lemma[] = Array.from(
      { length: FILTERED_SEARCH_LIMITS.words + 50 },
      (_unused: unknown, position: number): Lemma => ({
        headword: `كَتَب${"ا".repeat(position)}`,
        partOfSpeech: "noun",
        glosses: [`write ${position}`],
      }),
    );
    const data: DictionaryData = { ...FIXTURE_DICTIONARY, lemmas };
    const results = searchDictionary(
      data,
      buildSearchIndex(data),
      "write",
      "words",
    );
    expect(results.words).toHaveLength(FILTERED_SEARCH_LIMITS.words);
    expect(results.wordTotal).toBe(FILTERED_SEARCH_LIMITS.words + 50);
  });

  it("only lists more of the picked group", () => {
    const data = manyWordsData();
    const results = searchDictionary(
      data,
      buildSearchIndex(data),
      "كتب",
      "roots",
    );
    expect(results.words).toHaveLength(SEARCH_LIMITS.words);
  });

  it("keeps every total the same whichever group is picked", () => {
    const data = manyWordsData();
    const index = buildSearchIndex(data);
    const all = searchDictionary(data, index, "كتب");
    for (const filter of ["words", "roots", "patterns"] as const) {
      const picked = searchDictionary(data, index, "كتب", filter);
      expect(picked.wordTotal, filter).toBe(all.wordTotal);
      expect(picked.rootTotal, filter).toBe(all.rootTotal);
      expect(picked.patternTotal, filter).toBe(all.patternTotal);
      expect(picked.patternsFrom, filter).toBe(all.patternsFrom);
    }
  });

  it("takes patterns from the best words, not only the few listed", () => {
    const data = manyWordsData();
    const results = searchDictionary(data, buildSearchIndex(data), "كتب");
    // the first five words alone would only show one of the two patterns
    expect(results.patternTotal).toBe(2);
  });
});
