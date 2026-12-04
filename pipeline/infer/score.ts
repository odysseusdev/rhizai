import type { ExtractedLemma } from "../extract/lemmas";
import {
  buildContext,
  type InferenceContext,
  type InferenceMethod,
} from "./registry";

/** how one method did against the lemmas that already have an explicit root */
export type MethodScore = {
  name: string;
  bar: number;
  /** lemmas with an explicit root that the method was tried on */
  tried: number;
  /** lemmas the method gave an answer for */
  answered: number;
  /** answers that matched the explicit root */
  correct: number;
  /** correct / answered, or null when the method never answered */
  precision: number | null;
  /** true when the method never answered or its precision meets the bar */
  clearsBar: boolean;
};

/** raised when an enabled method scores under its bar, so the build stops */
export class MethodBelowBarError extends Error {
  /** @param failures the scores that missed their bar */
  constructor(readonly failures: readonly MethodScore[]) {
    super(
      `inference methods under their bar: ${failures
        .map(
          (score) =>
            `${score.name} scored ${formatPercent(score.precision)} (${score.correct} of ${score.answered}), bar ${formatPercent(score.bar)}`,
        )
        .join("; ")}`,
    );
    this.name = "MethodBelowBarError";
  }
}

/**
 * @param share a share from 0 to 1, or null
 * @returns the share as a percentage with one decimal, or "n/a"
 */
export function formatPercent(share: number | null): string {
  return share === null ? "n/a" : `${(share * 100).toFixed(1)}%`;
}

/**
 * scores one method by running it on every lemma that has an explicit root.
 * each lemma is tried with its own root hidden and removed from the root counts (leave-one-out).
 * @param method the method to score
 * @param lemmas lemmas with explicit roots attached
 * @returns the score
 */
export function scoreMethod(
  method: InferenceMethod,
  lemmas: readonly ExtractedLemma[],
): MethodScore {
  const fullContext: InferenceContext = buildContext(lemmas);
  let tried = 0;
  let answered = 0;
  let correct = 0;
  for (const lemma of lemmas) {
    const expected: string | undefined = lemma.rootLetters;
    if (lemma.rootSource !== "explicit" || expected === undefined) {
      continue;
    }
    tried += 1;
    const {
      rootLetters: _hidden,
      rootSource: _hiddenSource,
      ...hidden
    } = lemma;
    const context: InferenceContext = {
      ...fullContext,
      explicitRootCount: (rootLetters) =>
        fullContext.explicitRootCount(rootLetters) -
        (rootLetters === expected ? 1 : 0),
      // a verb under test must not find its own root under its own headword
      verbRootsFor: (vocalisedVerb) => {
        const roots: string[] = fullContext.verbRootsFor(vocalisedVerb);
        const ownIndex: number =
          lemma.partOfSpeech === "verb" && vocalisedVerb === lemma.headword
            ? roots.indexOf(expected)
            : -1;
        return ownIndex === -1
          ? roots
          : roots.filter((_, at) => at !== ownIndex);
      },
    };
    const answer: string | null = method.run(hidden, context);
    if (answer !== null) {
      answered += 1;
      if (answer === expected) {
        correct += 1;
      }
    }
  }
  const precision: number | null = answered === 0 ? null : correct / answered;
  return {
    name: method.name,
    bar: method.bar,
    tried,
    answered,
    correct,
    precision,
    clearsBar: precision === null || precision >= method.bar,
  };
}

/**
 * scores every method and stops the build when any misses its bar.
 * @param methods the enabled methods
 * @param lemmas lemmas with explicit roots attached
 * @returns the scores, in method order, for the build summary
 * @throws {MethodBelowBarError} naming every method under its bar
 */
export function scoreAndEnforce(
  methods: readonly InferenceMethod[],
  lemmas: readonly ExtractedLemma[],
): MethodScore[] {
  const scores: MethodScore[] = methods.map((method) =>
    scoreMethod(method, lemmas),
  );
  const failures: MethodScore[] = scores.filter((score) => !score.clearsBar);
  if (failures.length > 0) {
    throw new MethodBelowBarError(failures);
  }
  return scores;
}
