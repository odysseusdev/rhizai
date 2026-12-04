import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { type ExtractedLemma, extractLemmasFromDump } from "../extract/lemmas";
import { attachExplicitRoots } from "../roots/explicit";
import { inheritFromVerbMethod, inheritRootFromVerb } from "./inherit";
import { buildContext, runInference } from "./registry";
import { scoreMethod } from "./score";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "..",
  "fixtures",
  "dump.jsonl",
);

describe("inheritRootFromVerb", () => {
  let lemmas: ExtractedLemma[];

  /**
   * @param headword the vocalised headword
   * @returns the matching fixture lemma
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

  it("gives a verbal noun the root of its verb", () => {
    expect(inheritRootFromVerb(lemmaFor("كِتَابَة"), buildContext(lemmas))).toBe(
      "ك ت ب",
    );
  });

  it("gives a passive participle the root of its verb", () => {
    expect(inheritRootFromVerb(lemmaFor("مَكْتُوب"), buildContext(lemmas))).toBe(
      "ك ت ب",
    );
  });

  it("leaves a noun unrooted when its verb has no root", () => {
    expect(
      inheritRootFromVerb(lemmaFor("قِيَام"), buildContext(lemmas)),
    ).toBeNull();
  });

  it("gives nothing for a word that is not a verbal noun or participle", () => {
    expect(
      inheritRootFromVerb(lemmaFor("كَاتِب"), buildContext(lemmas)),
    ).toBeNull();
  });

  it("gives nothing when the verbs a word points at disagree", () => {
    const noun: ExtractedLemma = lemmaFor("كِتَابَة");
    const context = {
      ...buildContext(lemmas),
      verbRootsFor: () => ["ك ت ب", "د ر س"],
    };
    expect(inheritRootFromVerb(noun, context)).toBeNull();
  });

  it("runs after another method, so it can use a root that method inferred", () => {
    const withoutExplicit: ExtractedLemma[] = lemmas.map((lemma) => {
      const { rootLetters: _root, rootSource: _source, ...rest } = lemma;
      return rest;
    });
    const result: ExtractedLemma[] = runInference(withoutExplicit, [
      {
        name: "stub-verb",
        bar: 0,
        run: (lemma) => (lemma.headword === "كَتَبَ" ? "ك ت ب" : null),
      },
      inheritFromVerbMethod,
    ]);
    const noun: ExtractedLemma | undefined = result.find(
      (lemma) => lemma.headword === "كِتَابَة",
    );
    expect(noun).toMatchObject({
      rootLetters: "ك ت ب",
      rootSource: "inherit-from-verb",
    });
  });

  it("scores against explicit roots, never reading the word's own root", () => {
    const withExplicitNouns: ExtractedLemma[] = lemmas.map((lemma) =>
      lemma.headword === "كِتَابَة" || lemma.headword === "مَكْتُوب"
        ? {
            ...lemma,
            rootLetters: lemma.headword === "كِتَابَة" ? "ك ت ب" : "د ر س",
            rootSource: "explicit",
          }
        : lemma,
    );
    const score = scoreMethod(inheritFromVerbMethod, withExplicitNouns);
    // both answer ك ت ب from the verb, one explicit root agrees and one does not
    expect(score).toMatchObject({ answered: 2, correct: 1 });
  });
});
