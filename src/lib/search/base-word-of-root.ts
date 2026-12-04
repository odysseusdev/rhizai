import { normalise } from "../arabic/normalise";
import type { DictionaryData } from "../schema";

/**
 * the word a root opens on when it is picked from search on a wide screen. the data does not mark verb forms, and
 * members are not listed form I first, so this uses the verb with the fewest letters (form I is the shortest).
 * ties go to the lower id. a root with no verb opens on its first member.
 * @param data the loaded dictionary
 * @param rootId the root's id
 * @returns a lemma id, or undefined when the root is unknown or has no members
 */
export function baseWordOfRoot(
  data: DictionaryData,
  rootId: number,
): number | undefined {
  const root = data.roots[rootId];
  if (root === undefined) {
    return undefined;
  }
  let best: { lemmaId: number; length: number } | undefined;
  for (const lemmaId of root.memberIds) {
    const lemma = data.lemmas[lemmaId];
    if (lemma?.partOfSpeech !== "verb") {
      continue;
    }
    const length: number = normalise(lemma.headword).length;
    if (
      best === undefined ||
      length < best.length ||
      (length === best.length && lemmaId < best.lemmaId)
    ) {
      best = { lemmaId, length };
    }
  }
  return best?.lemmaId ?? root.memberIds[0];
}
