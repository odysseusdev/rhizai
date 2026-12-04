import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  type DetailFileName,
  type DictionaryFileName,
  parseDetailFile,
  parseDictionaryFile,
} from "./dictionary-schemas";

const FILE_NAMES: DictionaryFileName[] = [
  "lemmas",
  "roots",
  "patterns",
  "labels",
  "forms",
];

const DETAIL_FILES: [DetailFileName, string][] = [
  ["moreMeanings", "more-meanings"],
  ["etymology", "etymology"],
  ["wordForms", "word-forms"],
];

describe("detail schemas", () => {
  it.each(DETAIL_FILES)("accepts the real %s file", async (name, fileName) => {
    const text: string = await readFile(
      new URL(`../../../data/generated/${fileName}.json`, import.meta.url),
      "utf8",
    );
    expect(() => parseDetailFile(name, JSON.parse(text))).not.toThrow();
  });

  it("rejects a form that is not a form and a label", () => {
    expect(() => parseDetailFile("wordForms", { "0": [["كُتُب"]] })).toThrow(
      /word-forms\.json is not in the expected shape at 0\.0/,
    );
  });

  it("rejects an etymology that is not text", () => {
    expect(() => parseDetailFile("etymology", { "0": 5 })).toThrow(
      /etymology\.json/,
    );
  });

  it("rejects meanings that are not a list of text", () => {
    expect(() => parseDetailFile("moreMeanings", { "0": "scribe" })).toThrow(
      /more-meanings\.json/,
    );
  });
});

describe("dictionary schemas", () => {
  it.each(FILE_NAMES)("accepts the real %s.json", async (fileName) => {
    const text: string = await readFile(
      new URL(`../../../data/generated/${fileName}.json`, import.meta.url),
      "utf8",
    );
    expect(() => parseDictionaryFile(fileName, JSON.parse(text))).not.toThrow();
  });

  it("accepts a lemma flag and rejects one that is not a whole number", () => {
    const lemma = { headword: "x", partOfSpeech: "noun", glosses: ["x"] };
    expect(() =>
      parseDictionaryFile("lemmas", [{ ...lemma, detailFlags: 6 }]),
    ).not.toThrow();
    expect(() =>
      parseDictionaryFile("lemmas", [{ ...lemma, detailFlags: "6" }]),
    ).toThrow(/lemmas\.json/);
  });

  it("rejects a lemma with no headword and names the file and place", () => {
    expect(() =>
      parseDictionaryFile("lemmas", [{ partOfSpeech: "noun", glosses: ["x"] }]),
    ).toThrow(/lemmas\.json is not in the expected shape at 0\.headword/);
  });

  it("rejects a forms candidate that is not a tuple of ids", () => {
    expect(() => parseDictionaryFile("forms", { كتب: [["x"]] })).toThrow(
      /forms\.json/,
    );
  });

  it("rejects json of the wrong top-level kind", () => {
    expect(() => parseDictionaryFile("roots", { letters: "x" })).toThrow(
      /roots\.json/,
    );
  });
});
