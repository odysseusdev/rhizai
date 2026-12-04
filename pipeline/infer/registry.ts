import type { ExtractedLemma } from "../extract/lemmas";
import { withInferredRoot } from "../roots/explicit";

/** what a method may read besides the lemma itself */
export type InferenceContext = {
  /**
   * how many lemmas carry the given root as their explicit root.
   * while a method is being scored, the lemma under test is left out of this count (leave-one-out).
   */
  explicitRootCount: (rootLetters: string) => number;
  /**
   * the roots of the verb lemmas with this vocalised headword.
   * only verbs that already have a root count, from earlier methods or explicit.
   * several verbs can share a headword, so this is a list.
   */
  verbRootsFor: (vocalisedVerb: string) => string[];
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
 * groups the roots of verb lemmas by their vocalised headword.
 * @param lemmas lemmas, some with roots
 * @returns the roots found for each verb headword
 */
export function collectVerbRoots(
  lemmas: readonly ExtractedLemma[],
): Map<string, string[]> {
  const roots: Map<string, string[]> = new Map();
  for (const lemma of lemmas) {
    if (lemma.partOfSpeech === "verb" && lemma.rootLetters !== undefined) {
      roots.set(lemma.headword, [
        ...(roots.get(lemma.headword) ?? []),
        lemma.rootLetters,
      ]);
    }
  }
  return roots;
}

/**
 * builds the context from the lemmas as they stand.
 * @param lemmas lemmas with the roots found so far
 * @returns the context
 */
export function buildContext(
  lemmas: readonly ExtractedLemma[],
): InferenceContext {
  const counts: Map<string, number> = countExplicitRoots(lemmas);
  const verbRoots: Map<string, string[]> = collectVerbRoots(lemmas);
  return {
    explicitRootCount: (rootLetters) => counts.get(rootLetters) ?? 0,
    verbRootsFor: (vocalisedVerb) => verbRoots.get(vocalisedVerb) ?? [],
  };
}

/**
 * runs the methods in order, each over every lemma, so a later method sees the roots an earlier one found.
 * a lemma gets the first root found, and lemmas that already have a root are left alone.
 * @param lemmas lemmas with explicit roots attached
 * @param methods the enabled methods, in the fixed order they run
 * @returns new lemmas, the originals are not changed
 */
export function runInference(
  lemmas: readonly ExtractedLemma[],
  methods: readonly InferenceMethod[],
): ExtractedLemma[] {
  let current: readonly ExtractedLemma[] = lemmas;
  for (const method of methods) {
    const context: InferenceContext = buildContext(current);
    current = current.map((lemma) => {
      if (lemma.rootLetters !== undefined) {
        return lemma;
      }
      const rootLetters: string | null = method.run(lemma, context);
      return rootLetters === null
        ? lemma
        : withInferredRoot(lemma, rootLetters, method.name);
    });
  }
  return [...current];
}
