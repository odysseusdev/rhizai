import type { ExtractedLemma } from "../extract/lemmas";
import { clearVowelMethod } from "./clear-vowel";
import { inheritFromVerbMethod } from "./inherit";
import { buildNounPatternsMethod, type PatternScore } from "./noun-patterns";
import { type InferenceMethod, runInference } from "./registry";
import { MethodBelowBarError, type MethodScore, scoreMethod } from "./score";
import { verbFormsMethod } from "./verb-forms";
import { weakSlotMethod } from "./weak-slot";

/** the lemmas after inference, with how each method and noun pattern scored */
export type InferenceResult = {
  lemmas: ExtractedLemma[];
  /** one score per method, in the order they ran */
  scores: MethodScore[];
  patternScores: PatternScore[];
};

/**
 * runs every inference method in the fixed order: verb forms, inheritance from the verb, noun patterns,
 * weak-slot attestation, clear vowels.
 * each method is scored against the explicit roots just before it runs, on the lemmas as they stand then,
 * so a method is scored on what it will really see. the build stops if any method is under its bar.
 * @param lemmas lemmas with explicit roots attached
 * @returns the lemmas with inferred roots, and the scores
 * @throws {MethodBelowBarError} naming every method under its bar, after all have been scored
 */
export function inferRoots(lemmas: ExtractedLemma[]): InferenceResult {
  let current: ExtractedLemma[] = lemmas;
  let patternScores: PatternScore[] = [];
  const scores: MethodScore[] = [];
  const steps: ((stage: ExtractedLemma[]) => InferenceMethod)[] = [
    () => verbFormsMethod,
    () => inheritFromVerbMethod,
    (stage) => {
      const built = buildNounPatternsMethod(stage);
      patternScores = built.patternScores;
      return built.method;
    },
    () => weakSlotMethod,
    () => clearVowelMethod,
  ];
  for (const makeMethod of steps) {
    const method: InferenceMethod = makeMethod(current);
    scores.push(scoreMethod(method, current));
    current = runInference(current, [method]);
  }
  const failures: MethodScore[] = scores.filter((score) => !score.clearsBar);
  if (failures.length > 0) {
    throw new MethodBelowBarError(failures);
  }
  return { lemmas: current, scores, patternScores };
}
