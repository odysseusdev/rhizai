import type { ExtractedLemma } from "../extract/lemmas";
import type { SourceEntry } from "../extract/source-entry";

/** the etymology templates that state a root */
const ROOT_TEMPLATE: RegExp = /^ar-root/;

/**
 * collapses whitespace so "ك  ت ب" and "ك ت ب" are the same root.
 * @param letters root letters as written in the dump
 * @returns the letters separated by single spaces
 */
function tidyRoot(letters: string): string {
  return letters.trim().split(/\s+/).join(" ");
}

/**
 * reads the root wiktionary states for an entry, from its `ar-root` and `ar-rootbox` templates.
 * an entry that names more than one different root is ambiguous, so it gets none.
 * @param entry a cut-down dump entry
 * @returns the single root, or null when there is none or several
 */
export function readExplicitRoot(entry: SourceEntry): string | null {
  const roots: Set<string> = new Set();
  for (const template of entry.etymologyTemplates) {
    if (!ROOT_TEMPLATE.test(template.name)) {
      continue;
    }
    // arg 1 is the root, arg 2 (when set) is a second root
    for (const arg of ["1", "2"]) {
      const letters: string = tidyRoot(template.args[arg] ?? "");
      if (letters !== "") {
        roots.add(letters);
      }
    }
  }
  const [only] = [...roots];
  return roots.size === 1 && only !== undefined ? only : null;
}

/**
 * attaches the explicit root to every lemma that has one, marked explicit.
 * @param lemmas extracted lemmas
 * @returns new lemmas, the originals are not changed
 */
export function attachExplicitRoots(
  lemmas: ExtractedLemma[],
): ExtractedLemma[] {
  return lemmas.map((lemma) => {
    const rootLetters: string | null = readExplicitRoot(lemma.entry);
    return rootLetters === null
      ? lemma
      : { ...lemma, rootLetters, rootSource: "explicit" };
  });
}

/**
 * gives a lemma an inferred root, unless it already has an explicit one.
 * an explicit root always wins, even when a rule would infer a different root.
 * @param lemma the lemma
 * @param rootLetters the inferred root
 * @param method the name of the inference method, recorded as the root source
 * @returns a new lemma with the inferred root, or the same lemma when it is explicit
 */
export function withInferredRoot(
  lemma: ExtractedLemma,
  rootLetters: string,
  method: string,
): ExtractedLemma {
  if (lemma.rootSource === "explicit") {
    return lemma;
  }
  return { ...lemma, rootLetters, rootSource: method };
}
