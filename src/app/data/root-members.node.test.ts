import { readFile } from "node:fs/promises";
import { beforeAll, describe, expect, it } from "vitest";
import { orderRootMembers } from "../../lib/root-members";
import type { DictionaryData } from "../../lib/schema";
import { parseDictionaryFile } from "./dictionary-schemas";

/** the real generated files, so a data refresh that breaks the root list order fails here */
let data: DictionaryData;

/**
 * reads one of the real generated files.
 * @param name the file's name without `.json`
 * @returns the parsed json
 */
async function load(name: string): Promise<unknown> {
  return JSON.parse(
    await readFile(
      new URL(`../../../data/generated/${name}.json`, import.meta.url),
      "utf8",
    ),
  );
}

beforeAll(async () => {
  data = {
    lemmas: parseDictionaryFile("lemmas", await load("lemmas")),
    roots: parseDictionaryFile("roots", await load("roots")),
    patterns: parseDictionaryFile("patterns", await load("patterns")),
    labels: [],
    forms: {},
  };
}, 30_000);

describe("root word list on the real data", () => {
  it("opens k-t-b on its basic verb, with writer, book and office in the first ten", () => {
    const root = data.roots.find((candidate) => candidate.letters === "ك ت ب");
    expect(root).toBeDefined();
    const ordered: string[] = orderRootMembers(data, root?.memberIds ?? [])
      .slice(0, 10)
      .map((lemmaId) => data.lemmas[lemmaId]?.headword ?? "");
    expect(ordered[0]).toBe("كَتَبَ");
    for (const headword of ["كَاتِب", "كِتَاب", "مَكْتَب"]) {
      expect(ordered).toContain(headword);
    }
  });

  it("orders every root without losing or repeating a word", () => {
    for (const root of data.roots) {
      const ordered: number[] = orderRootMembers(data, root.memberIds);
      expect([...ordered].sort((left, right) => left - right)).toEqual(
        [...root.memberIds].sort((left, right) => left - right),
      );
    }
  });
});
