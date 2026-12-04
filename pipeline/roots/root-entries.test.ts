import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type { Root } from "../../src/lib/schema";
import { type ExtractedLemma, extractLemmasFromDump } from "../extract/lemmas";
import { attachExplicitRoots } from "./explicit";
import { buildRootEntries, type RootEntries } from "./root-entries";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "..",
  "fixtures",
  "dump.jsonl",
);

describe("buildRootEntries", () => {
  let lemmas: ExtractedLemma[];

  beforeAll(async () => {
    lemmas = attachExplicitRoots(await extractLemmasFromDump(FIXTURE_PATH));
  });

  /**
   * @param entries the built root entries
   * @param letters the root letters to find
   * @returns the matching root, or undefined
   */
  function rootFor(entries: RootEntries, letters: string): Root | undefined {
    return entries.roots.find((root) => root.letters === letters);
  }

  it("lists the member lemmas of a root", () => {
    const entries: RootEntries = buildRootEntries(lemmas, new Map());
    const writing: Root | undefined = rootFor(entries, "ك ت ب");
    const headwords: (string | undefined)[] = (writing?.memberIds ?? []).map(
      (id) => lemmas[id]?.headword,
    );
    expect(headwords).toEqual(
      expect.arrayContaining(["كَاتِب", "كَتَبَ", "كِتَاب", "مَكْتَب"]),
    );
    expect(headwords).not.toContain("مَكْتَبَة");
  });

  it("points each member lemma back at its root by id", () => {
    const entries: RootEntries = buildRootEntries(lemmas, new Map());
    const writing: Root | undefined = rootFor(entries, "ك ت ب");
    for (const id of writing?.memberIds ?? []) {
      expect(entries.roots[entries.lemmas[id]?.rootId ?? -1]?.letters).toBe(
        "ك ت ب",
      );
    }
  });

  it("attaches a curated gloss when the root has one", () => {
    const entries: RootEntries = buildRootEntries(
      lemmas,
      new Map([["ك ت ب", "writing"]]),
    );
    expect(rootFor(entries, "ك ت ب")?.gloss).toBe("writing");
  });

  it("gives a root with no curated gloss no gloss at all", () => {
    const entries: RootEntries = buildRootEntries(
      lemmas,
      new Map([["ك ت ب", "writing"]]),
    );
    const sun: Root | undefined = rootFor(entries, "ش م س");
    expect(sun).toBeDefined();
    expect(sun).not.toHaveProperty("gloss");
  });

  it("makes no entry for a curated root that no lemma uses", () => {
    const entries: RootEntries = buildRootEntries(
      lemmas,
      new Map([["ز ز ز", "nothing"]]),
    );
    expect(rootFor(entries, "ز ز ز")).toBeUndefined();
  });

  it("makes no entry for a root that has no members, and leaves rootless lemmas alone", () => {
    const entries: RootEntries = buildRootEntries(lemmas, new Map());
    expect(entries.roots.every((root) => root.memberIds.length > 0)).toBe(true);
    const library = entries.lemmas.find((lemma) => lemma.headword === "مَكْتَبَة");
    expect(library?.rootId).toBeUndefined();
  });

  it("sorts roots by letters so ids are stable", () => {
    const entries: RootEntries = buildRootEntries(lemmas, new Map());
    const letters: string[] = entries.roots.map((root) => root.letters);
    expect(letters).toEqual([...letters].sort());
  });
});
