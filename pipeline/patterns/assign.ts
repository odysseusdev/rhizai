import type { Pattern } from "../../src/lib/schema";
import type { ExtractedLemma } from "../extract/lemmas";
import { readFormTag } from "../infer/verb-forms";
import type { CuratedPattern } from "./curated";
import { vowelShape } from "./letters";
import { rootUnderTemplate } from "./matcher";
import { TEMPLATES } from "./templates";

/** the most example lemmas kept per pattern */
export const MAX_EXAMPLES: number = 5;

/** only nouns and adjectives are matched against noun templates */
const NOUN_PARTS_OF_SPEECH: ReadonlySet<string> = new Set(["noun", "adj"]);

/** the pattern table plus the lemmas, now pointing at their pattern by id */
export type PatternAssignment = {
  patterns: Pattern[];
  lemmas: ExtractedLemma[];
};

/**
 * a root is regular when it has three radicals and none is a weak letter.
 * @param rootLetters root letters separated by spaces
 * @returns true for three letters with no alef, waw, yeh or alef maqsura
 */
function isRegularRoot(rootLetters: string): boolean {
  const letters: string[] = rootLetters.split(" ");
  return (
    letters.length === 3 && !letters.some((letter) => /[اىويٱ]/.test(letter))
  );
}

/**
 * finds the curated pattern a lemma fits, or null.
 * a verb gets its form (I to X). a noun or adjective gets a pattern only when its root is regular and exactly one
 * curated noun template, applied to the headword, gives that same root and the headword's vowels match the pattern's.
 * a word that fits several gets none.
 * @param lemma the lemma, with its root set
 * @param curated the curated patterns
 * @returns the index into `curated`, or null
 */
function findPattern(
  lemma: ExtractedLemma,
  curated: readonly CuratedPattern[],
): number | null {
  if (lemma.partOfSpeech === "verb") {
    const formTag: string | null = readFormTag(lemma);
    const index: number = curated.findIndex(
      (pattern) =>
        pattern.match.kind === "verb" && pattern.match.formTag === formTag,
    );
    return formTag === null || index === -1 ? null : index;
  }
  if (
    !NOUN_PARTS_OF_SPEECH.has(lemma.partOfSpeech) ||
    lemma.rootLetters === undefined ||
    !isRegularRoot(lemma.rootLetters)
  ) {
    return null;
  }
  const fits: number[] = [];
  curated.forEach((pattern, index) => {
    if (pattern.match.kind !== "noun") {
      return;
    }
    const { templateId } = pattern.match;
    const template = TEMPLATES.find((candidate) => candidate.id === templateId);
    // the letters give the shape (فاعل) and the vowels tell مَفْعَل (a place) from مُفْعِل (a doer) apart
    if (
      template !== undefined &&
      rootUnderTemplate(lemma.headword, template) === lemma.rootLetters &&
      vowelShape(lemma.headword).join("|") ===
        vowelShape(pattern.template).join("|")
    ) {
      fits.push(index);
    }
  });
  const [only] = fits;
  return fits.length === 1 && only !== undefined ? only : null;
}

/**
 * gives each lemma the curated pattern it fits and builds the pattern table.
 * a pattern's id is its position among the patterns that have at least one lemma, in curated file order.
 * each pattern lists up to `MAX_EXAMPLES` example lemmas, one per root, preferring words whose root Wiktionary states.
 * verb examples count a verb's root too, so a pattern's examples span different roots.
 * @param lemmas lemmas in output order, a lemma's id is its position, with roots already set
 * @param curated the curated patterns
 * @returns the patterns, and the lemmas with `patternId` set
 */
export function assignPatterns(
  lemmas: readonly ExtractedLemma[],
  curated: readonly CuratedPattern[],
): PatternAssignment {
  const members: Map<number, number[]> = new Map();
  const matched: (number | null)[] = lemmas.map((lemma, lemmaId) => {
    const index: number | null = findPattern(lemma, curated);
    if (index !== null) {
      members.set(index, [...(members.get(index) ?? []), lemmaId]);
    }
    return index;
  });

  const used: number[] = curated.flatMap((_pattern, index) =>
    members.has(index) ? [index] : [],
  );
  const patternIds: Map<number, number> = new Map(
    used.map((curatedIndex, patternId) => [curatedIndex, patternId]),
  );
  const patterns: Pattern[] = used.map((curatedIndex): Pattern => {
    const pattern: CuratedPattern | undefined = curated[curatedIndex];
    const exampleIds: number[] = [];
    const roots: Set<string> = new Set();
    // explicit roots first, since those are Wiktionary's own, then lemma order
    const candidates: number[] = [...(members.get(curatedIndex) ?? [])].sort(
      (left, right) =>
        Number(lemmas[right]?.rootSource === "explicit") -
          Number(lemmas[left]?.rootSource === "explicit") || left - right,
    );
    for (const lemmaId of candidates) {
      const root: string | undefined = lemmas[lemmaId]?.rootLetters;
      if (root !== undefined && roots.has(root)) {
        continue;
      }
      if (root !== undefined) {
        roots.add(root);
      }
      exampleIds.push(lemmaId);
      if (exampleIds.length === MAX_EXAMPLES) {
        break;
      }
    }
    return {
      template: pattern?.template ?? "",
      meaning: pattern?.meaning ?? "",
      exampleIds,
    };
  });

  const linked: ExtractedLemma[] = lemmas.map((lemma, lemmaId) => {
    const index: number | null | undefined = matched[lemmaId];
    const patternId: number | undefined =
      index === null || index === undefined ? undefined : patternIds.get(index);
    return patternId === undefined ? lemma : { ...lemma, patternId };
  });
  return { patterns, lemmas: linked };
}
