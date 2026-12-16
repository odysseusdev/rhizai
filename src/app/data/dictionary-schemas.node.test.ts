import { readFile } from "node:fs/promises";
import { SCHEMA_VERSION } from "@lib/schema";
import { describe, expect, it } from "vitest";
import {
  type DetailFileName,
  type DictionaryFileName,
  parseDataFile,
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
    expect(() => parseDataFile(name, JSON.parse(text))).not.toThrow();
  });

  it("rejects a form that is not a form and a label", () => {
    expect(() => parseDataFile("wordForms", { "0": [["كُتُب"]] })).toThrow(
      /word-forms\.json is not in the expected shape at 0\.0/,
    );
  });

  it("rejects an etymology that is not text", () => {
    expect(() => parseDataFile("etymology", { "0": 5 })).toThrow(
      /etymology\.json/,
    );
  });

  it("rejects meanings that are not a list of text", () => {
    expect(() => parseDataFile("moreMeanings", { "0": "scribe" })).toThrow(
      /more-meanings\.json/,
    );
  });
});

describe("dictionary schemas", () => {
  it("the committed manifest has the schema version the code expects", async () => {
    const text: string = await readFile(
      new URL("../../../data/generated/manifest.json", import.meta.url),
      "utf8",
    );
    const manifest: { schemaVersion: unknown } = JSON.parse(text);
    expect(manifest.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it.each(FILE_NAMES)("accepts the real %s.json", async (fileName) => {
    const text: string = await readFile(
      new URL(`../../../data/generated/${fileName}.json`, import.meta.url),
      "utf8",
    );
    expect(() => parseDataFile(fileName, JSON.parse(text))).not.toThrow();
  });

  it("accepts a lemma flag and rejects one that is not a whole number", () => {
    const lemma = { headword: "x", partOfSpeech: "noun", glosses: ["x"] };
    expect(() =>
      parseDataFile("lemmas", [{ ...lemma, detailFlags: 6 }]),
    ).not.toThrow();
    expect(() =>
      parseDataFile("lemmas", [{ ...lemma, detailFlags: "6" }]),
    ).toThrow(/lemmas\.json/);
  });

  it("rejects a lemma with no headword and names the file and place", () => {
    expect(() =>
      parseDataFile("lemmas", [{ partOfSpeech: "noun", glosses: ["x"] }]),
    ).toThrow(/lemmas\.json is not in the expected shape at 0\.headword/);
  });

  it("rejects a forms candidate that is not a tuple of ids", () => {
    expect(() => parseDataFile("forms", { كتب: [["x"]] })).toThrow(
      /forms\.json/,
    );
  });

  it("rejects json of the wrong top-level kind", () => {
    expect(() => parseDataFile("roots", { letters: "x" })).toThrow(
      /roots\.json/,
    );
  });
});
