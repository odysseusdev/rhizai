import type { ExtractedLemma } from "../extract/lemmas";
import type { SourceEntry } from "../extract/source-entry";
import { rootUnderTemplate } from "../patterns/matcher";
import { type PatternTemplate, TEMPLATES } from "../patterns/templates";
import {
  buildContext,
  type InferenceContext,
  type InferenceMethod,
} from "./registry";

/** the method name recorded as `rootSource` */
export const NOUN_PATTERNS_METHOD_NAME: string = "noun-patterns";

/** the method's own bar, the same 95% every method has */
export const NOUN_PATTERNS_BAR: number = 0.95;

/** a pattern is only used when it scores at least this share of its checkable examples */
export const PATTERN_BAR: number = 0.9;

/** a pattern needs at least this many checkable examples before it is trusted */
export const PATTERN_MIN_EXAMPLES: number = 8;

/** only nouns and adjectives are matched, since the templates describe those */
const MATCHED_PARTS_OF_SPEECH: ReadonlySet<string> = new Set(["noun", "adj"]);

/** etymology templates that say a word was borrowed: borrowed, learned borrowing, semi-learned borrowing */
const BORROWING_TEMPLATES: ReadonlySet<string> = new Set([
  "bor",
  "bor+",
  "lbor",
  "slb",
]);

/** source language codes for arabic itself, which are not a foreign source */
const ARABIC_LANGUAGE_CODE: RegExp = /^ar($|-)/;

/** how one pattern did against lemmas with an explicit root */
export type PatternScore = {
  /** the template id */
  id: string;
  /** examples the pattern could be checked on: it matched, gave a regular attested root, and the word is not borrowed */
  checkable: number;
  correct: number;
  /** correct / checkable, or null with no examples */
  precision: number | null;
  /** true when it has enough examples and clears the bar, so it may infer roots */
  enabled: boolean;
};

/**
 * decides whether the etymology marks a word as borrowed from a non-arabic language.
 * @param entry a cut-down dump entry
 * @returns true when a borrowing template names a source language other than arabic
 */
export function isLoanword(entry: SourceEntry): boolean {
  return entry.etymologyTemplates.some(
    (template) =>
      BORROWING_TEMPLATES.has(template.name) &&
      !ARABIC_LANGUAGE_CODE.test(template.args["2"] ?? ""),
  );
}

/**
 * works out the roots one template gives a lemma, once the exclusion and attestation rules are applied.
 * @param lemma the lemma
 * @param template the template to try
 * @param context shared facts, used to check the root is attested on another lemma
 * @returns the root, or null when the template does not apply or the root is attested nowhere else
 */
function attestedRootUnder(
  lemma: ExtractedLemma,
  template: PatternTemplate,
  context: InferenceContext,
): string | null {
  if (
    !MATCHED_PARTS_OF_SPEECH.has(lemma.partOfSpeech) ||
    isLoanword(lemma.entry)
  ) {
    return null;
  }
  const root: string | null = rootUnderTemplate(lemma.headword, template);
  return root !== null && context.explicitRootCount(root) >= 1 ? root : null;
}

/**
 * scores every template alone against lemmas that already have an explicit root.
 * each lemma is tried with its own root left out of the attestation counts (leave-one-out).
 * @param lemmas lemmas with explicit roots attached
 * @param templates the templates to score
 * @returns one score per template, in template order
 */
export function scorePatterns(
  lemmas: readonly ExtractedLemma[],
  templates: readonly PatternTemplate[] = TEMPLATES,
): PatternScore[] {
  const fullContext: InferenceContext = buildContext(lemmas);
  const checkable: Map<string, number> = new Map();
  const correct: Map<string, number> = new Map();
  for (const lemma of lemmas) {
    const expected: string | undefined = lemma.rootLetters;
    if (lemma.rootSource !== "explicit" || expected === undefined) {
      continue;
    }
    const context: InferenceContext = {
      ...fullContext,
      explicitRootCount: (rootLetters) =>
        fullContext.explicitRootCount(rootLetters) -
        (rootLetters === expected ? 1 : 0),
    };
    for (const template of templates) {
      const root: string | null = attestedRootUnder(lemma, template, context);
      if (root === null) {
        continue;
      }
      checkable.set(template.id, (checkable.get(template.id) ?? 0) + 1);
      if (root === expected) {
        correct.set(template.id, (correct.get(template.id) ?? 0) + 1);
      }
    }
  }
  return templates.map((template): PatternScore => {
    const examples: number = checkable.get(template.id) ?? 0;
    const right: number = correct.get(template.id) ?? 0;
    const precision: number | null = examples === 0 ? null : right / examples;
    return {
      id: template.id,
      checkable: examples,
      correct: right,
      precision,
      enabled:
        examples >= PATTERN_MIN_EXAMPLES &&
        precision !== null &&
        precision >= PATTERN_BAR,
    };
  });
}

/**
 * gives a noun or adjective the root its enabled patterns agree on.
 * a root must be attested on another lemma, and borrowed words are skipped.
 * when the patterns give different roots the word gets none.
 * @param lemma the lemma
 * @param context shared facts about the other lemmas
 * @param templates the enabled templates
 * @returns the root, or null
 */
export function inferNounRoot(
  lemma: ExtractedLemma,
  context: InferenceContext,
  templates: readonly PatternTemplate[],
): string | null {
  const roots: Set<string> = new Set();
  for (const template of templates) {
    const root: string | null = attestedRootUnder(lemma, template, context);
    if (root !== null) {
      roots.add(root);
    }
  }
  const [only] = [...roots];
  return roots.size === 1 && only !== undefined ? only : null;
}

/**
 * builds the noun pattern method from its enabled patterns.
 * @param enabled the templates that cleared their own gate
 * @returns the method
 */
export function createNounPatternsMethod(
  enabled: readonly PatternTemplate[],
): InferenceMethod {
  return {
    name: NOUN_PATTERNS_METHOD_NAME,
    bar: NOUN_PATTERNS_BAR,
    run: (lemma, context) => inferNounRoot(lemma, context, enabled),
  };
}

/**
 * scores the patterns and builds the method from the ones that pass.
 * @param lemmas lemmas with explicit roots attached
 * @returns the method and every pattern's score, for the build summary
 */
export function buildNounPatternsMethod(lemmas: readonly ExtractedLemma[]): {
  method: InferenceMethod;
  patternScores: PatternScore[];
} {
  const patternScores: PatternScore[] = scorePatterns(lemmas);
  const enabledIds: ReadonlySet<string> = new Set(
    patternScores.filter((score) => score.enabled).map((score) => score.id),
  );
  return {
    method: createNounPatternsMethod(
      TEMPLATES.filter((template) => enabledIds.has(template.id)),
    ),
    patternScores,
  };
}
