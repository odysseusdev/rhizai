import { readFile } from "node:fs/promises";
import { beforeAll, describe, expect, it } from "vitest";
import {
  linkArabicRun,
  resolveArabicLink,
} from "../../lib/resolve-arabic-link";
import type { DictionaryData } from "../../lib/schema";
import { baseWordOfRoot } from "../../lib/search/base-word-of-root";
import {
  buildSearchIndex,
  type SearchIndex,
} from "../../lib/search/build-search-index";
import type { ResultFilter } from "../../lib/search/result-filter";
import {
  type SearchResults,
  searchDictionary,
} from "../../lib/search/search-dictionary";
import { parseDictionaryFile } from "./dictionary-schemas";

/** the real generated files, so a pipeline change that breaks search fails here */
let data: DictionaryData;
let index: SearchIndex;

beforeAll(async () => {
  const load = async (name: string): Promise<unknown> =>
    JSON.parse(
      await readFile(
        new URL(`../../../data/generated/${name}.json`, import.meta.url),
        "utf8",
      ),
    );
  data = {
    lemmas: parseDictionaryFile("lemmas", await load("lemmas")),
    roots: parseDictionaryFile("roots", await load("roots")),
    patterns: parseDictionaryFile("patterns", await load("patterns")),
    labels: parseDictionaryFile("labels", await load("labels")),
    forms: parseDictionaryFile("forms", await load("forms")),
  };
  index = buildSearchIndex(data);
}, 30_000);

/**
 * searches the real data.
 * @param query what the user typed
 * @param filter the group picked with a chip, which lists more of that group
 * @returns the results
 */
function search(query: string, filter: ResultFilter = "all"): SearchResults {
  return searchDictionary(data, index, query, filter);
}

/**
 * the headwords of the listed words.
 * @param results search results
 * @returns the headwords in order
 */
function headwords(results: SearchResults): string[] {
  return results.words.map((word) => data.lemmas[word.lemmaId]?.headword ?? "");
}

describe("search on the real data", () => {
  it("keeps the form keys in order, so prefix search needs no sorting", () => {
    expect(index.formKeys).toEqual(Object.keys(data.forms));
  });

  it("finds كَاتِب from the plural كاتبون and says it is a plural", () => {
    const results: SearchResults = search("كاتبون");
    expect(headwords(results)).toContain("كَاتِب");
    const labelled = results.words.find(
      (word) => word.matchedForm?.labelId !== undefined,
    );
    expect(data.labels[labelled?.matchedForm?.labelId ?? -1]).toMatch(/plural/);
  });

  it("finds a word that has particles or pronouns attached", () => {
    const wanted: [query: string, headword: string][] = [
      ["بالكتاب", "كِتَاب"],
      ["والكتاب", "كِتَاب"],
      ["للكتاب", "كِتَاب"],
      ["كتابها", "كِتَاب"],
      ["كتابتها", "كِتَابَة"],
      ["والمدرسة", "مَدْرَسَة"],
      ["يكتبونها", "كَتَبَ"],
      ["مستشفاه", "مُسْتَشْفًى"],
    ];
    for (const [query, headword] of wanted) {
      const results: SearchResults = search(query);
      expect(headwords(results), query).toContain(headword);
      expect(results.exactLemmaId, query).toBeUndefined();
    }
  });

  it("lists a word's own spelling before another form when something is attached", () => {
    expect(headwords(search("والمدرسة"))[0]).toBe("مَدْرَسَة");
  });

  it("lists the book before the name for بالكتاب, which has the article attached", () => {
    const listed: string[] = headwords(search("بالكتاب"));
    expect(listed[0]).toBe("كِتَاب");
    expect(listed).toContain("اَلْكِتَاب");
  });

  it("still finds اللَّٰه for بالله, where the article is part of the word", () => {
    expect(headwords(search("بالله"))[0]).toBe("اللَّٰه");
  });

  it("does not put a verb after a preposition or the article", () => {
    expect(headwords(search("كتابها"))).not.toContain("تَابَ");
    expect(headwords(search("بالتاب"))).not.toContain("تَابَ");
  });

  it("leaves out affixes and other things that are not words on their own", () => {
    expect(headwords(search("وبيته"))).not.toContain("ـِيَّة");
  });

  it("does not take a real word apart", () => {
    expect(headwords(search("كتاب"))).not.toContain("تَابَ");
  });

  it("returns كَتَبَ and the root ك ت ب for كتب, with patterns from the words", () => {
    const results: SearchResults = search("كتب");
    expect(headwords(results)).toContain("كَتَبَ");
    expect(
      results.roots.map((root) => data.roots[root.rootId]?.letters),
    ).toContain("ك ت ب");
    expect(results.patternsFrom).toBe("words");
    expect(results.patterns.length).toBeGreaterThan(0);
  });

  it("ignores harakat", () => {
    expect(headwords(search("كَاتِب"))).toContain("كَاتِب");
  });

  it("finds كَاتِب from the transliteration katib without accents", () => {
    expect(headwords(search("katib")).slice(0, 10)).toContain("كَاتِب");
  });

  it("finds words glossed writer, and the root for writing", () => {
    const writer: SearchResults = search("writer");
    expect(
      writer.words.some((word) =>
        data.lemmas[word.lemmaId]?.glosses.some((gloss) =>
          gloss.includes("writer"),
        ),
      ),
    ).toBe(true);
    expect(
      search("writing").roots.map((root) => data.roots[root.rootId]?.letters),
    ).toContain("ك ت ب");
  });

  it("finds كَتَبَ for the english to write", () => {
    // the default list is short, so this looks in the longer list a Words chip gives
    expect(headwords(search("to write", "words"))).toContain("كَتَبَ");
  });

  it("opens the root ك ت ب on the verb كَتَبَ", () => {
    const rootId: number = data.roots.findIndex(
      (root) => root.letters === "ك ت ب",
    );
    const base: number | undefined = baseWordOfRoot(data, rootId);
    expect(data.lemmas[base ?? -1]?.headword).toBe("كَتَبَ");
  });

  it("stays quick on one-letter queries", () => {
    for (const query of ["ك", "a", "ا"]) {
      // a warm-up call, then the best of three, so a slow shared ci runner or a cold start does not fail it.
      // the limit is for a search that scans far too much, not for a few milliseconds
      search(query);
      let fastest: number = Number.POSITIVE_INFINITY;
      let results: SearchResults = search(query);
      for (let run = 0; run < 3; run += 1) {
        const started: number = performance.now();
        results = search(query);
        fastest = Math.min(fastest, performance.now() - started);
      }
      expect(fastest).toBeLessThan(250);
      expect(results.words.length).toBeLessThanOrEqual(30);
    }
  });
});

describe("arabic mentioned in text, on the real data", () => {
  it("opens كَتَبَ from the note on كِتَاب", () => {
    const book: number = data.lemmas.findIndex(
      (lemma) => lemma.headword === "كِتَاب" && lemma.partOfSpeech === "noun",
    );
    const note: string | undefined = data.lemmas[book]?.glosses.find((gloss) =>
      gloss.startsWith("verbal noun of كَتَبَ"),
    );
    expect(note).toBeDefined();
    const target = resolveArabicLink(data, "كَتَبَ", book);
    expect(target?.kind).toBe("word");
    if (target?.kind === "word") {
      expect(data.lemmas[target.lemmaId]?.headword).toBe("كَتَبَ");
    }
  });

  it("sends a spelling shared by several words to the search results", () => {
    expect(resolveArabicLink(data, "كتب")).toEqual({
      kind: "search",
      text: "كتب",
    });
  });

  it("never links a lone letter", () => {
    expect(resolveArabicLink(data, "ب")).toBeUndefined();
  });

  it("splits a phrase into the words that link", () => {
    const pieces = linkArabicRun(data, "كَتَبَ يَكْتُبُ");
    expect(pieces.map((piece) => piece.text).join("")).toBe("كَتَبَ يَكْتُبُ");
    expect(pieces.some((piece) => piece.target !== undefined)).toBe(true);
  });
});
