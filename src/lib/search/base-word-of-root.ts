import { basicVerbId } from "../root-members";
import type { DictionaryData } from "../schema";

/**
 * the word a root opens on when it is picked from search on a wide screen: the root's basic verb (see `basicVerbId`),
 * the same word its list starts with. a root with no verb opens on its first member.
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
  return basicVerbId(data, root.memberIds) ?? root.memberIds[0];
}
