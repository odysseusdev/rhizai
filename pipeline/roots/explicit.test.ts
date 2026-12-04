import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { type ExtractedLemma, extractLemmasFromDump } from "../extract/lemmas";
import {
  attachExplicitRoots,
  readExplicitRoot,
  withInferredRoot,
} from "./explicit";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "..",
  "fixtures",
  "dump.jsonl",
);

describe("explicit roots", () => {
  let lemmas: ExtractedLemma[];

  /**
   * @param headword the vocalised headword
   * @returns the matching lemma
   * @throws {Error} when the fixture has no such lemma
   */
  function lemmaFor(headword: string): ExtractedLemma {
    const found: ExtractedLemma | undefined = lemmas.find(
      (lemma) => lemma.headword === headword,
    );
    if (found === undefined) {
      throw new Error(`fixture has no lemma ${headword}`);
    }
    return found;
  }

  beforeAll(async () => {
    lemmas = attachExplicitRoots(await extractLemmasFromDump(FIXTURE_PATH));
  });

  it("reads a root from ar-root and marks it explicit", () => {
    expect(lemmaFor("كَاتِب").rootLetters).toBe("ك ت ب");
    expect(lemmaFor("كَاتِب").rootSource).toBe("explicit");
  });

  it("reads a root from ar-rootbox", () => {
    expect(lemmaFor("كِتَاب").rootLetters).toBe("ك ت ب");
  });

  it("leaves a lemma with no root template without one", () => {
    expect(lemmaFor("مَكْتَبَة").rootLetters).toBeUndefined();
    expect(lemmaFor("مَكْتَبَة").rootSource).toBeUndefined();
  });

  it("gives no root when the entry names several different roots", () => {
    expect(lemmaFor("أَحَد").rootLetters).toBeUndefined();
  });

  it("does not count the same root twice as several roots", () => {
    const entry = lemmaFor("كَاتِب").entry;
    const doubled = {
      ...entry,
      etymologyTemplates: [
        ...entry.etymologyTemplates,
        ...entry.etymologyTemplates,
      ],
    };
    expect(readExplicitRoot(doubled)).toBe("ك ت ب");
  });

  it("explicit wins over any later inference", () => {
    const writer: ExtractedLemma = lemmaFor("كَاتِب");
    const result: ExtractedLemma = withInferredRoot(
      writer,
      "م ن ع",
      "noun-pattern",
    );
    expect(result.rootLetters).toBe("ك ت ب");
    expect(result.rootSource).toBe("explicit");
  });

  it("records the method on an inferred root", () => {
    const result: ExtractedLemma = withInferredRoot(
      lemmaFor("مَكْتَبَة"),
      "ك ت ب",
      "noun-pattern",
    );
    expect(result.rootLetters).toBe("ك ت ب");
    expect(result.rootSource).toBe("noun-pattern");
  });

  it("does not change the lemma it was given", () => {
    const library: ExtractedLemma = lemmaFor("مَكْتَبَة");
    withInferredRoot(library, "ك ت ب", "noun-pattern");
    expect(library.rootLetters).toBeUndefined();
  });
});
