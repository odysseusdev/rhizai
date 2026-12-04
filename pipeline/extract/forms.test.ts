import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { normalise } from "../../src/lib/arabic/normalise";
import { type BuiltFormsIndex, buildFormsIndex } from "./forms";
import {
  type ExtractedLemma,
  extractLemma,
  extractLemmasFromDump,
} from "./lemmas";
import { parseSourceEntry } from "./source-entry";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "..",
  "fixtures",
  "dump.jsonl",
);

describe("buildFormsIndex", () => {
  let lemmas: ExtractedLemma[];
  let built: BuiltFormsIndex;

  beforeAll(async () => {
    lemmas = await extractLemmasFromDump(FIXTURE_PATH);
    built = buildFormsIndex(lemmas);
  });

  it("resolves an inflected form to its lemma and label", () => {
    const candidates = built.index[normalise("كاتبون")];
    expect(candidates).toHaveLength(1);
    const [lemmaId, labelId] = candidates?.[0] ?? [-1];
    expect(lemmas[lemmaId]?.headword).toBe("كَاتِب");
    expect(built.labels[labelId ?? -1]).toContain("plural");
  });

  it("returns every candidate for an ambiguous form", () => {
    const candidates = built.index[normalise("علم")] ?? [];
    const headwords: (string | undefined)[] = candidates.map(
      ([id]) => lemmas[id]?.headword,
    );
    expect(headwords).toEqual(expect.arrayContaining(["عِلْم", "عَلَم"]));
    expect(candidates).toHaveLength(2);
  });

  it("returns nothing for an unknown form", () => {
    expect(built.index[normalise("زززز")]).toBeUndefined();
  });

  it("finds a lemma by its own headword, with no label", () => {
    const candidates = built.index[normalise("كتاب")] ?? [];
    const book = candidates.find(([id]) => lemmas[id]?.headword === "كِتَاب");
    expect(book).toEqual([
      lemmas.findIndex((lemma) => lemma.headword === "كِتَاب"),
    ]);
  });

  it("does not index romanisation", () => {
    expect(built.index.kātib).toBeUndefined();
  });

  it("sorts labels and gives the same index twice", () => {
    expect(built.labels).toEqual([...built.labels].sort());
    expect(JSON.stringify(buildFormsIndex(lemmas))).toBe(JSON.stringify(built));
  });

  it("drops the label when one lemma has several readings of the same form", () => {
    // كتبت is first, second and third person at once once the harakat are gone
    const entry = parseSourceEntry(
      {
        word: "كتب",
        pos: "verb",
        senses: [{ glosses: ["to write"] }],
        forms: [
          { form: "كَتَبَ", tags: ["canonical", "form-i"] },
          { form: "كَتَبْتُ", tags: ["first-person", "past", "singular"] },
          {
            form: "كَتَبْتَ",
            tags: ["second-person", "masculine", "past", "singular"],
          },
          {
            form: "كَتَبَتْ",
            tags: ["feminine", "past", "singular", "third-person"],
          },
        ],
      },
      1,
    );
    const lemma: ExtractedLemma | null = extractLemma(entry);
    const single: BuiltFormsIndex = buildFormsIndex(
      lemma === null ? [] : [lemma],
    );
    // all three collapse to one key with no single reading, so no label
    expect(single.index[normalise("كتبت")]).toEqual([[0]]);
    expect(single.labels).toEqual([]);
  });

  it("does not label the headword when a labelled form spells the same", () => {
    const entry = parseSourceEntry(
      {
        word: "كتاب",
        pos: "noun",
        senses: [{ glosses: ["book"] }],
        forms: [
          { form: "كِتَاب", tags: ["canonical", "masculine"] },
          // a form that is spelled like the headword once vowels are dropped
          { form: "كُتَاب", tags: ["plural"] },
        ],
      },
      1,
    );
    const lemma: ExtractedLemma | null = extractLemma(entry);
    const single: BuiltFormsIndex = buildFormsIndex(
      lemma === null ? [] : [lemma],
    );
    expect(single.index[normalise("كتاب")]).toEqual([[0]]);
    expect(single.labels).toEqual([]);
  });
});
