import type { DictionaryData } from "../schema";
import { foldLatin, latinTokens } from "./fold-latin";
import { isSortedStrictly } from "./sorted-prefix";

/** a word to the ids it appears in, with its keys in order so a typed beginning can find its words */
export type TokenIndex = {
  ids: Map<string, number[]>;
  sortedTokens: string[];
};

/** everything search needs that is not in the files as they arrive, built once when the dictionary is ready */
export type SearchIndex = {
  /** the keys of the forms index in code-unit order */
  formKeys: string[];
  /** english gloss words and folded transliterations, to lemma ids */
  lemmaTokens: TokenIndex;
  /** words of each root's core idea, to root ids */
  rootTokens: TokenIndex;
};

/**
 * adds an id under each of its tokens, once per token.
 * @param ids the map being built
 * @param tokens the tokens for one entry
 * @param id the entry's id
 */
function addTokens(
  ids: Map<string, number[]>,
  tokens: string[],
  id: number,
): void {
  for (const token of new Set(tokens)) {
    const existing: number[] | undefined = ids.get(token);
    if (existing === undefined) {
      ids.set(token, [id]);
    } else {
      existing.push(id);
    }
  }
}

/**
 * finishes a token index by sorting its keys.
 * @param ids the map of token to ids
 * @returns the token index
 */
function toTokenIndex(ids: Map<string, number[]>): TokenIndex {
  return { ids, sortedTokens: [...ids.keys()].sort() };
}

/**
 * builds the extra lookups search needs. the english index covers every gloss word and the transliteration of each word,
 * so `writer`, `books` and `katib` all find something. the forms keys are checked to be in order, and sorted once if not.
 * @param data the loaded dictionary
 * @returns the search index
 */
export function buildSearchIndex(data: DictionaryData): SearchIndex {
  const formKeys: string[] = Object.keys(data.forms);
  if (!isSortedStrictly(formKeys)) {
    formKeys.sort();
  }

  const lemmaIds: Map<string, number[]> = new Map();
  data.lemmas.forEach((lemma, lemmaId) => {
    const tokens: string[] = lemma.glosses.flatMap((gloss) =>
      latinTokens(gloss),
    );
    if (lemma.transliteration !== undefined) {
      tokens.push(...latinTokens(lemma.transliteration));
      // the whole transliteration as one key too, so a multi-word one still matches typed as it is
      tokens.push(foldLatin(lemma.transliteration));
    }
    addTokens(lemmaIds, tokens, lemmaId);
  });

  const rootIds: Map<string, number[]> = new Map();
  data.roots.forEach((root, rootId) => {
    if (root.gloss !== undefined) {
      addTokens(rootIds, latinTokens(root.gloss), rootId);
    }
  });

  return {
    formKeys,
    lemmaTokens: toTokenIndex(lemmaIds),
    rootTokens: toTokenIndex(rootIds),
  };
}
