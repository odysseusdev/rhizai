import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type ExtractedLemma, extractLemmasFromDump } from "./lemmas";
import {
  DumpFormatError,
  entryGlosses,
  parseSourceEntry,
} from "./source-entry";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "..",
  "fixtures",
  "dump.jsonl",
);

/**
 * @param lemmas extracted lemmas
 * @param headword the vocalised headword to find
 * @returns the matching lemma, or undefined
 */
function find(
  lemmas: ExtractedLemma[],
  headword: string,
): ExtractedLemma | undefined {
  return lemmas.find((lemma) => lemma.headword === headword);
}

describe("extractLemmasFromDump", () => {
  it("keeps a lemma with gloss and transliteration", async () => {
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    const writer: ExtractedLemma | undefined = find(lemmas, "كَاتِب");
    expect(writer?.partOfSpeech).toBe("noun");
    expect(writer?.transliteration).toBe("kātib");
    expect(writer?.glosses).toEqual([
      "writer, author",
      "clerk, secretary",
      "scribe",
    ]);
  });

  it("keeps at most three glosses", async () => {
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    expect(find(lemmas, "كَاتِب")?.glosses).toHaveLength(3);
  });

  it("leaves out a lemma with no gloss", async () => {
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    expect(find(lemmas, "قَامَ")).toBeUndefined();
  });

  it("leaves out entries that are only an inflected form", async () => {
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    expect(find(lemmas, "كُتَّاب")).toBeUndefined();
    expect(find(lemmas, "كَاتِبُونَ")).toBeUndefined();
  });

  it("keeps verbal nouns and participles, which are derived words", async () => {
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    expect(find(lemmas, "كِتَابَة")).toBeDefined();
    expect(find(lemmas, "مَكْتُوب")).toBeDefined();
  });

  it("uses the vocalised canonical form as the headword", async () => {
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    const verb: ExtractedLemma | undefined = find(lemmas, "كَتَبَ");
    expect(verb?.sourceWord).toBe("كتب");
  });

  it("orders lemmas by normalised headword, then part of speech, then source order", async () => {
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    const sameWord: ExtractedLemma[] = lemmas.filter(
      (lemma) => lemma.sourceWord === "علم",
    );
    expect(sameWord).toHaveLength(2);
    // both are nouns, so the earlier source line (عِلْم) comes first
    expect(sameWord.map((lemma) => lemma.headword)).toEqual(["عِلْم", "عَلَم"]);
    expect(lemmas.indexOf(sameWord[0] as ExtractedLemma)).toBe(
      lemmas.indexOf(sameWord[1] as ExtractedLemma) - 1,
    );
  });
});

describe("parseSourceEntry", () => {
  it("rejects a line that is not an entry", () => {
    expect(() => parseSourceEntry([1, 2], 7)).toThrow(DumpFormatError);
    expect(() => parseSourceEntry({ pos: "noun" }, 7)).toThrow("line 7");
  });

  it("keeps a gloss that appears twice only once, in its first place", () => {
    const entry = parseSourceEntry(
      {
        word: "بنت",
        lang_code: "ar",
        pos: "noun",
        head_templates: [{ args: { "1": "بِنْت" } }],
        senses: [
          { glosses: ["female equivalent of x"] },
          { glosses: ["daughter"] },
          { glosses: ["female equivalent of x"] },
        ],
      },
      1,
    );
    expect(entryGlosses(entry)).toEqual(["female equivalent of x", "daughter"]);
  });
});
