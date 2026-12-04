import type { ExtractedLemma } from "../extract/lemmas";
import type { InferenceContext, InferenceMethod } from "./registry";

/** the method name recorded as `rootSource` */
export const INHERIT_METHOD_NAME: string = "inherit-from-verb";

/** sense tags that mark a verbal noun or a participle, the words that share their verb's root */
const DERIVED_TAGS: ReadonlySet<string> = new Set([
  "noun-from-verb",
  "participle",
]);

/**
 * gives a verbal noun or participle the root of the verb it comes from.
 * the verb is found by the vocalised word the dump's `form_of` names.
 * answers nothing when no named verb has a root, or when the named verbs disagree.
 * @param lemma the lemma
 * @param context shared facts, including the roots of verbs
 * @returns the verb's root, or null
 */
export function inheritRootFromVerb(
  lemma: ExtractedLemma,
  context: InferenceContext,
): string | null {
  const roots: Set<string> = new Set();
  for (const sense of lemma.entry.senses) {
    if (!sense.tags.some((tag) => DERIVED_TAGS.has(tag))) {
      continue;
    }
    for (const verbWord of sense.formOfWords) {
      for (const root of context.verbRootsFor(verbWord)) {
        roots.add(root);
      }
    }
  }
  const [only] = [...roots];
  return roots.size === 1 && only !== undefined ? only : null;
}

/** inheritance from the verb as a registry method, with the bar from the design (95%) */
export const inheritFromVerbMethod: InferenceMethod = {
  name: INHERIT_METHOD_NAME,
  bar: 0.95,
  run: inheritRootFromVerb,
};
