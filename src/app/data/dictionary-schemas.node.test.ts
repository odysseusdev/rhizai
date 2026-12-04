import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  type DictionaryFileName,
  parseDictionaryFile,
} from "./dictionary-schemas";

const FILE_NAMES: DictionaryFileName[] = [
  "lemmas",
  "roots",
  "patterns",
  "labels",
  "forms",
];

describe("dictionary schemas", () => {
  it.each(FILE_NAMES)("accepts the real %s.json", async (fileName) => {
    const text: string = await readFile(
      new URL(`../../../data/generated/${fileName}.json`, import.meta.url),
      "utf8",
    );
    expect(() => parseDictionaryFile(fileName, JSON.parse(text))).not.toThrow();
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
