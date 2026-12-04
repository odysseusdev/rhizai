import { describe, expect, it } from "vitest";
import type { ExtractedLemma } from "../extract/lemmas";
import {
  buildContext,
  countExplicitRoots,
  type InferenceMethod,
  runInference,
} from "./registry";
import { MethodBelowBarError, scoreAndEnforce, scoreMethod } from "./score";

/**
 * @param headword the headword
 * @param rootLetters the explicit root, or undefined for an unrooted lemma
 * @returns a minimal lemma
 */
function makeLemma(headword: string, rootLetters?: string): ExtractedLemma {
  return {
    headword,
    partOfSpeech: "noun",
    glosses: ["x"],
    sourceWord: headword,
    entry: {
      word: headword,
      partOfSpeech: "noun",
      senses: [],
      forms: [],
      etymologyTemplates: [],
      headTemplates: [],
      sourceLine: 1,
    },
    ...(rootLetters === undefined
      ? {}
      : { rootLetters, rootSource: "explicit" }),
  };
}

/**
 * @param name the method name
 * @param bar the bar
 * @param answers answers by headword, anything missing is no answer
 * @returns a stub method
 */
function stubMethod(
  name: string,
  bar: number,
  answers: Record<string, string>,
): InferenceMethod {
  return { name, bar, run: (lemma) => answers[lemma.headword] ?? null };
}

const SCORED: ExtractedLemma[] = [
  makeLemma("a", "ك ت ب"),
  makeLemma("b", "د ر س"),
  makeLemma("c", "ق ر ء"),
  makeLemma("d", "ع ل م"),
  makeLemma("unrooted"),
];

describe("scoreMethod", () => {
  it("counts only the answers a method gives, against explicit roots", () => {
    const score = scoreMethod(
      stubMethod("stub", 0.5, {
        a: "ك ت ب",
        b: "د ر س",
        c: "x x x",
        unrooted: "ك ك ك",
      }),
      SCORED,
    );
    expect(score).toMatchObject({ tried: 4, answered: 3, correct: 2 });
    expect(score.precision).toBeCloseTo(2 / 3);
  });

  it("hides the lemma's own root from the method", () => {
    const seen: (string | undefined)[] = [];
    scoreMethod(
      {
        name: "peek",
        bar: 0,
        run: (lemma) => {
          seen.push(lemma.rootLetters, lemma.rootSource);
          return null;
        },
      },
      SCORED,
    );
    expect(seen.every((value) => value === undefined)).toBe(true);
  });

  it("leaves the lemma under test out of the root counts", () => {
    const counts: number[] = [];
    scoreMethod(
      {
        name: "count",
        bar: 0,
        run: (_lemma, context) => {
          counts.push(context.explicitRootCount("ك ت ب"));
          return null;
        },
      },
      [makeLemma("a", "ك ت ب"), makeLemma("b", "ك ت ب")],
    );
    // each lemma sees only the other one
    expect(counts).toEqual([1, 1]);
  });

  it("passes a method that never answers, with no precision", () => {
    const score = scoreMethod(stubMethod("silent", 0.95, {}), SCORED);
    expect(score.precision).toBeNull();
    expect(score.clearsBar).toBe(true);
  });
});

describe("scoreAndEnforce", () => {
  const perfect: InferenceMethod = stubMethod("perfect", 0.95, {
    a: "ك ت ب",
    b: "د ر س",
  });
  const sloppy: InferenceMethod = stubMethod("sloppy", 0.95, {
    a: "ك ت ب",
    b: "wrong",
  });

  it("returns scores when every method clears its bar", () => {
    const scores = scoreAndEnforce([perfect], SCORED);
    expect(scores).toHaveLength(1);
    expect(scores[0]?.clearsBar).toBe(true);
  });

  it("fails the build and names a method under its bar", () => {
    expect(() => scoreAndEnforce([perfect, sloppy], SCORED)).toThrow(
      MethodBelowBarError,
    );
    expect(() => scoreAndEnforce([perfect, sloppy], SCORED)).toThrow(
      /sloppy scored 50\.0% \(1 of 2\), bar 95\.0%/,
    );
  });
});

describe("runInference", () => {
  const context = buildContext(countExplicitRoots(SCORED));

  it("gives unrooted lemmas the first root found, recording the method", () => {
    const [result] = runInference(
      [makeLemma("unrooted")],
      [
        stubMethod("first", 0, { unrooted: "ك ت ب" }),
        stubMethod("second", 0, { unrooted: "د ر س" }),
      ],
      context,
    );
    expect(result).toMatchObject({
      rootLetters: "ك ت ب",
      rootSource: "first",
    });
  });

  it("never changes a lemma that already has an explicit root", () => {
    const [result] = runInference(
      [makeLemma("a", "ك ت ب")],
      [stubMethod("rival", 0, { a: "د ر س" })],
      context,
    );
    expect(result).toMatchObject({
      rootLetters: "ك ت ب",
      rootSource: "explicit",
    });
  });

  it("leaves a lemma unrooted when no method answers", () => {
    const [result] = runInference(
      [makeLemma("zzz")],
      [stubMethod("m", 0, {})],
      context,
    );
    expect(result?.rootLetters).toBeUndefined();
  });
});
