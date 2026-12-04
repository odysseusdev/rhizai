import type { ExtractedLemma } from "../extract/lemmas";
import { withInferredRoot } from "../roots/explicit";

/** what a method may read besides the lemma itself */
export type InferenceContext = {
  /**
   * how many lemmas carry the given root as their explicit root.
   * while a method is being scored, the lemma under test is left out of this count (leave-one-out).
   */
  explicitRootCount: (rootLetters: string) => number;
};

/** one way of working out a root, scored on its own */
export type InferenceMethod = {
  /** recorded as the lemma's `rootSource`, so it must be stable and unique */
  name: string;
  /** the least share of answers that must match the explicit root, from 0 to 1 */
  bar: number;
  /**
   * works out a root for a lemma.
   * a method must not read the root templates in `lemma.entry`, since scoring hides the lemma's own root.
   * @param lemma the lemma, with no root set
   * @param context shared facts about the other lemmas
   * @returns the root letters separated by spaces, or null when the method has no answer
   */
  run: (lemma: ExtractedLemma, context: InferenceContext) => string | null;
};

/**
 * counts lemmas per explicit root, for methods that rely on which roots exist.
 * @param lemmas lemmas with explicit roots already attached
 * @returns the counts by root letters
 */
export function countExplicitRoots(
  lemmas: readonly ExtractedLemma[],
): Map<string, number> {
  const counts: Map<string, number> = new Map();
  for (const lemma of lemmas) {
    if (lemma.rootSource === "explicit" && lemma.rootLetters !== undefined) {
      counts.set(lemma.rootLetters, (counts.get(lemma.rootLetters) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * builds the context for a real build, using every explicit root.
 * @param counts explicit root counts from `countExplicitRoots`
 * @returns the context
 */
export function buildContext(
  counts: ReadonlyMap<string, number>,
): InferenceContext {
  return { explicitRootCount: (rootLetters) => counts.get(rootLetters) ?? 0 };
}

/**
 * runs the methods in order and gives each lemma the first root found.
 * lemmas that already have a root, explicit or inferred, are left alone.
 * @param lemmas lemmas with explicit roots attached
 * @param methods the enabled methods, in the fixed order they run
 * @param context shared facts about the lemmas
 * @returns new lemmas, the originals are not changed
 */
export function runInference(
  lemmas: readonly ExtractedLemma[],
  methods: readonly InferenceMethod[],
  context: InferenceContext,
): ExtractedLemma[] {
  return lemmas.map((lemma) => {
    if (lemma.rootLetters !== undefined) {
      return lemma;
    }
    for (const method of methods) {
      const rootLetters: string | null = method.run(lemma, context);
      if (rootLetters !== null) {
        return withInferredRoot(lemma, rootLetters, method.name);
      }
    }
    return lemma;
  });
}
