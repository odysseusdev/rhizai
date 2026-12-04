import type { ExtractedLemma } from "../extract/lemmas";
import type { InferenceContext, InferenceMethod } from "./registry";
import { readFormTag, readVerbStem } from "./verb-forms";

/** the method name recorded as `rootSource` */
export const WEAK_SLOT_METHOD_NAME: string = "weak-slot";

/** the letters an alef or alef maqsura in the stem can stand for */
const WEAK_RADICAL_OPTIONS: readonly string[] = ["و", "ي"];

/** an alef or alef maqsura in a stem slot, which hides which weak letter the root has */
const HIDDEN_WEAK_LETTER: RegExp = /[اى]/;

/**
 * fills the single hidden weak letter of a verb stem with the option whose root exists elsewhere.
 * `قَامَ` has the stem ق ا م, which is ق و م or ق ي م, and only one of them is on another lemma.
 * answers nothing when the stem has no hidden letter or more than one, when neither option is attested,
 * or when both are.
 * form I verbs are left to the clear-vowel method: attestation alone scored 87% on them, under the bar,
 * while forms II to X scored 99%.
 * @param lemma the lemma
 * @param context shared facts, used to check which root is attested on another lemma
 * @returns the root, or null
 */
export function inferWeakSlotRoot(
  lemma: ExtractedLemma,
  context: InferenceContext,
): string | null {
  const stem: string[] | null = readVerbStem(lemma);
  if (stem === null || readFormTag(lemma) === "form-i") {
    return null;
  }
  const hiddenSlots: number[] = stem.flatMap((letter, slot) =>
    HIDDEN_WEAK_LETTER.test(letter) ? [slot] : [],
  );
  const [slot] = hiddenSlots;
  if (hiddenSlots.length !== 1 || slot === undefined) {
    return null;
  }
  const attested: string[] = WEAK_RADICAL_OPTIONS.map((option) =>
    stem.map((letter, at) => (at === slot ? option : letter)).join(" "),
  ).filter((root) => context.explicitRootCount(root) >= 1);
  const [only] = attested;
  return attested.length === 1 && only !== undefined ? only : null;
}

/** weak-slot attestation as a registry method, with the bar from the design (95%) */
export const weakSlotMethod: InferenceMethod = {
  name: WEAK_SLOT_METHOD_NAME,
  bar: 0.95,
  run: inferWeakSlotRoot,
};
