import type { Root } from "../../src/lib/schema";
import { compareText, type ExtractedLemma } from "../extract/lemmas";

/** the root table plus the lemmas, now pointing at their root by id */
export type RootEntries = {
  roots: Root[];
  lemmas: ExtractedLemma[];
};

/**
 * builds a root entry for every root that has at least one member lemma.
 * a root's id is its position, roots are sorted by letters. a curated gloss is attached when one exists and never guessed otherwise.
 * a curated root that no lemma uses gets no entry.
 * @param lemmas lemmas in output order, a lemma's id is its position
 * @param glosses curated root letters to gloss
 * @returns the roots, and the lemmas with `rootId` set
 */
export function buildRootEntries(
  lemmas: ExtractedLemma[],
  glosses: ReadonlyMap<string, string>,
): RootEntries {
  const members: Map<string, number[]> = new Map();
  lemmas.forEach((lemma, lemmaId) => {
    if (lemma.rootLetters === undefined) {
      return;
    }
    const list: number[] = members.get(lemma.rootLetters) ?? [];
    list.push(lemmaId);
    members.set(lemma.rootLetters, list);
  });

  const letters: string[] = [...members.keys()].sort(compareText);
  const rootIds: Map<string, number> = new Map(
    letters.map((root, rootId) => [root, rootId]),
  );
  const roots: Root[] = letters.map((root): Root => {
    const gloss: string | undefined = glosses.get(root);
    return {
      letters: root,
      memberIds: members.get(root) ?? [],
      ...(gloss === undefined ? {} : { gloss }),
    };
  });

  const linked: ExtractedLemma[] = lemmas.map((lemma) =>
    lemma.rootLetters === undefined
      ? lemma
      : { ...lemma, rootId: rootIds.get(lemma.rootLetters) },
  );
  return { roots, lemmas: linked };
}
