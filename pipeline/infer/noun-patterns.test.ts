import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type ExtractedLemma, extractLemmasFromDump } from "../extract/lemmas";
import type { SourceTemplate } from "../extract/source-entry";
import { parseTemplate } from "../patterns/templates";
import {
  buildNounPatternsMethod,
  createNounPatternsMethod,
  inferNounRoot,
  isLoanword,
  scorePatterns,
} from "./noun-patterns";
import type { InferenceContext } from "./registry";
import { scoreMethod } from "./score";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "..",
  "fixtures",
  "dump.jsonl",
);

const DOER = parseTemplate("فاعل");
const PLACE = parseTemplate("مفعل");
const SINGLE = parseTemplate("فعلة");

/** roots made only of regular letters, used to build words that fit a pattern */
const ROOTS: readonly string[] = [
  "ك ت ب",
  "د ر س",
  "ق ر ب",
  "ن ظ ر",
  "ج ل س",
  "خ ر ج",
  "ش ر ب",
  "ح م د",
  "ص ب ر",
  "ف ت ح",
];

/**
 * @param headword the vocalised headword
 * @param options part of speech, explicit root and etymology templates
 * @returns a minimal lemma
 */
function makeLemma(
  headword: string,
  options: {
    partOfSpeech?: string;
    rootLetters?: string;
    etymologyTemplates?: SourceTemplate[];
  } = {},
): ExtractedLemma {
  const partOfSpeech: string = options.partOfSpeech ?? "noun";
  return {
    headword,
    partOfSpeech,
    glosses: ["x"],
    sourceWord: headword,
    entry: {
      word: headword,
      partOfSpeech,
      senses: [],
      forms: [],
      etymologyTemplates: options.etymologyTemplates ?? [],
      headTemplates: [],
      sourceLine: 1,
    },
    ...(options.rootLetters === undefined
      ? {}
      : { rootLetters: options.rootLetters, rootSource: "explicit" }),
  };
}

/**
 * @param root a root such as `ك ت ب`
 * @returns the active participle spelling of it, e.g. كَاتِب
 */
function doerWord(root: string): string {
  const [first, second, third] = root.split(" ");
  return `${first}َا${second}ِ${third}`;
}

/**
 * builds a data set where the first `count` roots each have a فاعل word and a plain noun that attests the root.
 * @param count how many roots get a doer word
 * @param wrongRoots how many of those words carry a different explicit root
 * @returns the lemmas
 */
function doerDataset(count: number, wrongRoots = 0): ExtractedLemma[] {
  const lemmas: ExtractedLemma[] = [];
  ROOTS.slice(0, count).forEach((root, index) => {
    lemmas.push(makeLemma(`باب${index}`, { rootLetters: root }));
    lemmas.push(
      makeLemma(doerWord(root), {
        rootLetters: index < wrongRoots ? "ء ء ء" : root,
      }),
    );
  });
  return lemmas;
}

/**
 * @param attested the roots that count as present on another lemma
 * @returns a stub context
 */
function contextWith(attested: readonly string[]): InferenceContext {
  return {
    explicitRootCount: (rootLetters) =>
      attested.includes(rootLetters) ? 1 : 0,
    verbRootsFor: () => [],
  };
}

describe("isLoanword", () => {
  it("flags the fixture's borrowed word and not a native one", async () => {
    const lemmas = await extractLemmasFromDump(FIXTURE_PATH);
    const telephone = lemmas.find((lemma) => lemma.glosses[0] === "telephone");
    const writer = lemmas.find((lemma) => lemma.headword === "كَاتِب");
    expect(telephone && isLoanword(telephone.entry)).toBe(true);
    expect(writer && isLoanword(writer.entry)).toBe(false);
  });

  it("does not count a borrowing from arabic, or a plain derivation", () => {
    const fromArabic = makeLemma("x", {
      etymologyTemplates: [{ name: "bor", args: { "1": "ar", "2": "ar-cls" } }],
    });
    const derived = makeLemma("x", {
      etymologyTemplates: [{ name: "der", args: { "1": "ar", "2": "akk" } }],
    });
    expect(isLoanword(fromArabic.entry)).toBe(false);
    expect(isLoanword(derived.entry)).toBe(false);
  });
});

describe("inferNounRoot", () => {
  it("accepts a root that is present on another lemma", () => {
    expect(
      inferNounRoot(makeLemma("كَاتِب"), contextWith(["ك ت ب"]), [DOER]),
    ).toBe("ك ت ب");
  });

  it("assigns nothing when the root is found on no other lemma", () => {
    expect(
      inferNounRoot(makeLemma("كَاتِب"), contextWith([]), [DOER]),
    ).toBeNull();
  });

  it("assigns nothing when the patterns give different attested roots", () => {
    // مَلَكَة fits مفعل (root ل ك ة) and فعلة (root م ل ك)
    const context: InferenceContext = contextWith(["ل ك ة", "م ل ك"]);
    const word: ExtractedLemma = makeLemma("مَلَكَة");
    expect(inferNounRoot(word, context, [PLACE])).toBe("ل ك ة");
    expect(inferNounRoot(word, context, [SINGLE])).toBe("م ل ك");
    expect(inferNounRoot(word, context, [PLACE, SINGLE])).toBeNull();
  });

  it("keeps a root when every matching pattern agrees", () => {
    expect(
      inferNounRoot(makeLemma("كَاتِب"), contextWith(["ك ت ب"]), [DOER, DOER]),
    ).toBe("ك ت ب");
  });

  it("does not pattern match a borrowed word", () => {
    const borrowed: ExtractedLemma = makeLemma("كَاتِب", {
      etymologyTemplates: [{ name: "bor", args: { "1": "ar", "2": "en" } }],
    });
    expect(inferNounRoot(borrowed, contextWith(["ك ت ب"]), [DOER])).toBeNull();
  });

  it("only matches nouns and adjectives", () => {
    const verb: ExtractedLemma = makeLemma("كَاتِب", { partOfSpeech: "verb" });
    expect(inferNounRoot(verb, contextWith(["ك ت ب"]), [DOER])).toBeNull();
  });
});

describe("scorePatterns", () => {
  const doerScore = (lemmas: ExtractedLemma[]) =>
    scorePatterns(lemmas, [DOER]).find((score) => score.id === "فاعل");

  it("enables a pattern with enough examples above the bar", () => {
    expect(doerScore(doerDataset(9))).toMatchObject({
      checkable: 9,
      correct: 9,
      enabled: true,
    });
  });

  it("leaves a pattern out when it has fewer than 8 checkable examples", () => {
    expect(doerScore(doerDataset(7))).toMatchObject({
      checkable: 7,
      correct: 7,
      enabled: false,
    });
  });

  it("leaves a pattern out when it scores under 90%", () => {
    // 10 examples, 2 with a different explicit root: 80%
    const score = doerScore(doerDataset(10, 2));
    expect(score?.precision).toBeCloseTo(0.8);
    expect(score?.enabled).toBe(false);
  });

  it("leaves the example's own root out of the attestation count", () => {
    // a single doer word with no other lemma on its root has nothing to attest it
    expect(
      doerScore([makeLemma("كَاتِب", { rootLetters: "ك ت ب" })]),
    ).toMatchObject({ checkable: 0, enabled: false });
  });
});

describe("buildNounPatternsMethod", () => {
  it("builds a method from only the patterns that pass, and it scores above its bar", () => {
    const lemmas: ExtractedLemma[] = doerDataset(9);
    const { method, patternScores } = buildNounPatternsMethod(lemmas);
    expect(patternScores.find((score) => score.id === "فاعل")?.enabled).toBe(
      true,
    );
    expect(scoreMethod(method, lemmas).clearsBar).toBe(true);
  });

  it("uses no pattern, so answers nothing, when none are enabled", () => {
    const method = createNounPatternsMethod([]);
    expect(method.run(makeLemma("كَاتِب"), contextWith(["ك ت ب"]))).toBeNull();
  });
});
