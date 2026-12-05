import { describe, expect, it } from "vitest";
import {
  type CliticSplit,
  cliticSplits,
  describeCliticSplit,
  stemFits,
} from "./clitics";

/**
 * finds the split with the given front and back.
 * @param key the query
 * @param prefix what was taken off the front
 * @param suffix what was taken off the back
 * @returns the stems of the splits that took off exactly those
 */
function stemsFor(key: string, prefix: string, suffix: string): string[] {
  return cliticSplits(key)
    .filter(
      (split: CliticSplit) =>
        split.prefix === prefix && split.suffix === suffix,
    )
    .map((split: CliticSplit) => split.stem);
}

describe("cliticSplits", () => {
  it("takes a conjunction, a preposition and the article off the front", () => {
    expect(stemsFor("بالكتاب", "بال", "")).toEqual(["كتاب"]);
    expect(stemsFor("والكتاب", "وال", "")).toEqual(["كتاب"]);
    expect(stemsFor("وبالكتاب", "وبال", "")).toEqual(["كتاب"]);
    expect(stemsFor("وكتاب", "و", "")).toEqual(["كتاب"]);
    expect(stemsFor("سيكتب", "س", "")).toEqual(["يكتب"]);
  });

  it("reads لل as for the, with the article left off the stem", () => {
    const split: CliticSplit | undefined = cliticSplits("للكتاب").find(
      (candidate) => candidate.prefix === "لل",
    );
    expect(split?.stem).toBe("كتاب");
    expect(split?.prefixMeaning).toBe("for the");
  });

  it("takes a pronoun off the back", () => {
    expect(stemsFor("كتابها", "", "ها")).toEqual(["كتاب"]);
    expect(stemsFor("كتابنا", "", "نا")).toEqual(["كتاب"]);
    expect(stemsFor("كتبني", "", "ني")).toEqual(["كتب"]);
  });

  it("takes both ends off at once", () => {
    const split: CliticSplit | undefined = cliticSplits("وكتابهم").find(
      (candidate) => candidate.prefix === "و" && candidate.suffix === "هم",
    );
    expect(split?.stem).toBe("كتاب");
    expect(split?.prefixMeaning).toBe("and");
    expect(split?.suffixMeaning).toBe("their or them");
  });

  it("puts back the letters a pronoun hides", () => {
    // ة is written ه in the shared normalisation, and ى is written ي
    expect(stemsFor("كتابتها", "", "ها")).toEqual(["كتابت", "كتابه"]);
    expect(stemsFor("مستشفاه", "", "ه")).toEqual(["مستشفا", "مستشفي"]);
    expect(stemsFor("ابوه", "", "ه").sort()).toEqual(["اب", "ابو"]);
  });

  it("only changes the stem when a pronoun was taken off", () => {
    expect(stemsFor("وكتابت", "و", "")).toEqual(["كتابت"]);
  });

  it("never returns the query as it stands, or a stem of one letter", () => {
    expect(
      cliticSplits("كتاب").every((split) => split.prefix + split.suffix !== ""),
    ).toBe(true);
    expect(cliticSplits("وب")).toEqual([]);
    expect(cliticSplits("ه")).toEqual([]);
  });

  it("puts the splits that take off the fewest letters first", () => {
    const splits: CliticSplit[] = cliticSplits("وكتابها");
    const taken: number[] = splits.map(
      (split) => split.prefix.length + split.suffix.length,
    );
    expect(taken).toEqual([...taken].sort((left, right) => left - right));
  });
});

describe("describeCliticSplit", () => {
  /**
   * reads one split of a query.
   * @param key the query
   * @param prefix what was taken off the front
   * @param suffix what was taken off the back
   * @returns the split
   */
  function splitOf(key: string, prefix: string, suffix: string): CliticSplit {
    const split: CliticSplit | undefined = cliticSplits(key).find(
      (candidate) => candidate.prefix === prefix && candidate.suffix === suffix,
    );
    if (split === undefined) {
      throw new Error(`no split of ${key}`);
    }
    return split;
  }

  it("says what was attached at the start, the end or both", () => {
    expect(describeCliticSplit(splitOf("بالكتاب", "بال", ""))).toBe(
      "with “in the” at the start",
    );
    expect(describeCliticSplit(splitOf("كتابها", "", "ها"))).toBe(
      "with “her” at the end",
    );
    expect(describeCliticSplit(splitOf("وكتابها", "و", "ها"))).toBe(
      "with “and” at the start and “her” at the end",
    );
  });
});

describe("stemFits", () => {
  /**
   * reads one split of a query.
   * @param key the query
   * @param prefix what was taken off the front
   * @param suffix what was taken off the back
   * @returns the split
   */
  function splitOf(key: string, prefix: string, suffix: string): CliticSplit {
    const split: CliticSplit | undefined = cliticSplits(key).find(
      (candidate) => candidate.prefix === prefix && candidate.suffix === suffix,
    );
    if (split === undefined) {
      throw new Error(`no split of ${key}`);
    }
    return split;
  }

  it("lets the article and the prepositions go before nouns and the like, not verbs", () => {
    for (const [key, prefix] of [
      ["بالكتاب", "بال"],
      ["والكتاب", "وال"],
      ["بكتاب", "ب"],
      ["ككتاب", "ك"],
    ] as const) {
      const split: CliticSplit = splitOf(key, prefix, "");
      for (const kind of ["noun", "adj", "name", "num", "adv", "pron", "det"]) {
        expect(stemFits(split, kind), `${key} before ${kind}`).toBe(true);
      }
      for (const kind of ["verb", "prep", "conj", "particle", "intj"]) {
        expect(stemFits(split, kind), `${key} before ${kind}`).toBe(false);
      }
    }
  });

  it("lets ل go before a verb as well, as in لِيَكْتُبَ", () => {
    const split: CliticSplit = splitOf("ليكتب", "ل", "");
    expect(stemFits(split, "verb")).toBe(true);
    expect(stemFits(split, "noun")).toBe(true);
  });

  it("lets the future marker go before a verb only", () => {
    const split: CliticSplit = splitOf("سيكتب", "س", "");
    expect(stemFits(split, "verb")).toBe(true);
    expect(stemFits(split, "noun")).toBe(false);
  });

  it("puts no limit on a bare conjunction", () => {
    const split: CliticSplit = splitOf("وكتاب", "و", "");
    for (const kind of ["noun", "verb", "prep", "conj", "particle", "adv"]) {
      expect(stemFits(split, kind), kind).toBe(true);
    }
  });

  it("lets a pronoun end words that can take one", () => {
    const split: CliticSplit = splitOf("كتابها", "", "ها");
    for (const kind of [
      "noun",
      "adj",
      "name",
      "verb",
      "prep",
      "adv",
      "particle",
      "conj",
    ]) {
      expect(stemFits(split, kind), kind).toBe(true);
    }
    for (const kind of ["pron", "intj", "det"]) {
      expect(stemFits(split, kind), kind).toBe(false);
    }
  });

  it("never uses a part of a word, or something that is not a word, as a stem", () => {
    for (const split of [
      splitOf("وكتاب", "و", ""),
      splitOf("كتابها", "", "ها"),
    ]) {
      for (const kind of [
        "suffix",
        "prefix",
        "interfix",
        "character",
        "symbol",
        "punct",
        "article",
        "abbrev",
      ]) {
        expect(stemFits(split, kind), kind).toBe(false);
      }
    }
  });
});
