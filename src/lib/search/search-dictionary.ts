import { normalise } from "../arabic/normalise";
import type { DictionaryData } from "../schema";
import type { SearchIndex, TokenIndex } from "./build-search-index";
import { type CliticMatch, findCliticMatches } from "./clitic-match";
import { foldLatin, latinTokens } from "./fold-latin";
import {
  compareRankedWords,
  MATCH_RANK,
  type RankedWord,
} from "./rank-results";
import type { ResultFilter } from "./result-filter";
import { findPrefixRange } from "./sorted-prefix";

/** the most results listed in each group on the all view. the totals still count everything found. */
export const SEARCH_LIMITS = {
  words: 5,
  roots: 5,
  patterns: 5,
} as const;

/** the most results listed in the one group a filter chip picks. the screen shows them a page at a time. */
export const FILTERED_SEARCH_LIMITS = {
  words: 200,
  roots: 200,
  patterns: 200,
} as const;

/**
 * how many of the best words the patterns of the words are taken from. a constant of its own, so the patterns
 * (and the Patterns chip count) are the same whatever the filter and however many words are listed.
 */
const PATTERN_SOURCE_WORDS: number = 30;

/** most form keys read for one prefix, so a one-letter query stays quick */
const MAX_PREFIX_KEYS: number = 4000;

/** a word result. when it was reached through an inflected form, `matchedForm` says which. */
export type WordResult = {
  lemmaId: number;
  matchedForm?: { form: string; labelId?: number };
};

export type RootResult = { rootId: number };

/** a pattern result with a word that shows it */
export type PatternResult = { patternId: number; exampleLemmaId?: number };

export type SearchResults = {
  /** the query as typed, trimmed */
  query: string;
  words: WordResult[];
  wordTotal: number;
  roots: RootResult[];
  rootTotal: number;
  patterns: PatternResult[];
  patternTotal: number;
  /** whether the patterns came from the query itself or from the words that matched */
  patternsFrom: "query" | "words";
  /** the best word that is exactly what was typed, if any, so Enter can open it */
  exactLemmaId?: number;
  /** true when a very short query hit the read limit, so the totals are at least these numbers */
  totalsAreLowerBounds: boolean;
};

const EMPTY_RESULTS: SearchResults = {
  query: "",
  words: [],
  wordTotal: 0,
  roots: [],
  rootTotal: 0,
  patterns: [],
  patternTotal: 0,
  patternsFrom: "query",
  totalsAreLowerBounds: false,
};

/** matches arabic letters, so a query with any is searched as arabic */
const ARABIC_LETTER: RegExp = /[؀-ۿ]/;

/**
 * removes spaces, for comparing root letters and pattern templates.
 * @param text letters that may be spaced out
 * @returns the letters run together
 */
function compact(text: string): string {
  return text.replace(/\s+/g, "");
}

/**
 * the beginning of a typed query counts as a match, but an exact one comes first.
 * @param key the full text being compared
 * @param query the compacted, normalised query
 * @returns 0 for exact, 1 for a prefix, undefined for no match
 */
function exactOrPrefix(key: string, query: string): 0 | 1 | undefined {
  if (key === query) {
    return 0;
  }
  return key.startsWith(query) ? 1 : undefined;
}

/**
 * finds the roots whose letters start with the query.
 * @param data the dictionary
 * @param query the normalised query with spaces removed
 * @returns matching root ids, exact matches first
 */
function matchRootsByLetters(data: DictionaryData, query: string): number[] {
  const matches: { rootId: number; kind: 0 | 1; size: number }[] = [];
  data.roots.forEach((root, rootId) => {
    const kind: 0 | 1 | undefined = exactOrPrefix(
      normalise(compact(root.letters)),
      query,
    );
    if (kind !== undefined) {
      matches.push({ rootId, kind, size: root.memberIds.length });
    }
  });
  matches.sort(
    (left, right) =>
      left.kind - right.kind ||
      right.size - left.size ||
      left.rootId - right.rootId,
  );
  return matches.map((match) => match.rootId);
}

/**
 * finds the patterns whose template starts with the query.
 * @param data the dictionary
 * @param query the normalised query with spaces removed
 * @returns matching pattern ids, exact matches first
 */
function matchPatternsByTemplate(
  data: DictionaryData,
  query: string,
): number[] {
  const matches: { patternId: number; kind: 0 | 1 }[] = [];
  data.patterns.forEach((pattern, patternId) => {
    const kind: 0 | 1 | undefined = exactOrPrefix(
      normalise(compact(pattern.template)),
      query,
    );
    if (kind !== undefined) {
      matches.push({ patternId, kind });
    }
  });
  matches.sort(
    (left, right) => left.kind - right.kind || left.patternId - right.patternId,
  );
  return matches.map((match) => match.patternId);
}

/** a word found on the arabic path, before ordering */
type ArabicMatch = RankedWord & {
  matchedForm?: { form: string; labelId?: number };
};

/**
 * looks the query up in the forms index: exact first, then every key that starts with it.
 * each word keeps its best match. a form that is the word's own spelling is not reported as an inflected form.
 * @param data the dictionary
 * @param index the search index
 * @param key the normalised query
 * @returns the words, ordered, and whether the read limit was hit
 */
function matchArabicWords(
  data: DictionaryData,
  index: SearchIndex,
  key: string,
): { words: ArabicMatch[]; hitLimit: boolean } {
  const best: Map<number, ArabicMatch> = new Map();
  const headwordKeys: Map<number, string> = new Map();

  const consider = (formKey: string, isExact: boolean): void => {
    for (const [lemmaId, labelId] of data.forms[formKey] ?? []) {
      let headwordKey: string | undefined = headwordKeys.get(lemmaId);
      if (headwordKey === undefined) {
        headwordKey = normalise(data.lemmas[lemmaId]?.headword ?? "");
        headwordKeys.set(lemmaId, headwordKey);
      }
      const isOwnSpelling: boolean = formKey === headwordKey;
      const rank: number = isExact
        ? isOwnSpelling
          ? MATCH_RANK.exactHeadword
          : MATCH_RANK.exactForm
        : isOwnSpelling
          ? MATCH_RANK.prefixHeadword
          : MATCH_RANK.prefixForm;
      const existing: ArabicMatch | undefined = best.get(lemmaId);
      if (existing !== undefined && existing.rank <= rank) {
        continue;
      }
      const match: ArabicMatch = {
        lemmaId,
        rank,
        length: headwordKey.length,
        isExact: rank <= MATCH_RANK.exactForm,
      };
      if (!isOwnSpelling) {
        match.matchedForm = { form: formKey };
        if (labelId !== undefined) {
          match.matchedForm.labelId = labelId;
        }
      }
      best.set(lemmaId, match);
    }
  };

  if (data.forms[key] !== undefined) {
    consider(key, true);
  }
  const { start, end } = findPrefixRange(index.formKeys, key);
  const stop: number = Math.min(end, start + MAX_PREFIX_KEYS);
  for (let position = start; position < stop; position += 1) {
    const formKey: string | undefined = index.formKeys[position];
    if (formKey !== undefined && formKey !== key) {
      consider(formKey, false);
    }
  }
  return {
    words: [...best.values()].sort(compareRankedWords),
    hitLimit: end > stop,
  };
}

/**
 * adds the words a query reaches by taking attached particles and pronouns off it, when the query matches no word or form directly.
 * a query that is a word or a form is never taken apart, so a word that starts with a particle letter keeps its own meaning.
 * an attached match ranks below a direct one and above a start-of-word one (its own spelling before another form), is never the exact match, and replaces a worse match of the same word.
 * @param data the dictionary
 * @param key the normalised query
 * @param words the words found by looking the query up as it stands
 * @returns the words with the attached ones added, in order
 */
function addAttachedMatches(
  data: DictionaryData,
  key: string,
  words: ArabicMatch[],
): ArabicMatch[] {
  if (words.some((word) => word.rank <= MATCH_RANK.exactForm)) {
    return words;
  }
  const attached: CliticMatch[] = findCliticMatches(data, key);
  if (attached.length === 0) {
    return words;
  }
  const byLemma: Map<number, ArabicMatch> = new Map(
    words.map((word) => [word.lemmaId, word]),
  );
  for (const { lemmaId, split, isOwnSpelling, leavesArticle } of attached) {
    const rank: number = isOwnSpelling
      ? MATCH_RANK.attachedHeadword
      : MATCH_RANK.attachedForm;
    const existing: ArabicMatch | undefined = byLemma.get(lemmaId);
    if (existing !== undefined && existing.rank <= rank) {
      continue;
    }
    byLemma.set(lemmaId, {
      lemmaId,
      rank,
      leavesArticle,
      stripped: split.prefix.length + split.suffix.length,
      length: normalise(data.lemmas[lemmaId]?.headword ?? "").length,
      isExact: false,
    });
  }
  return [...byLemma.values()].sort(compareRankedWords);
}

/**
 * every id whose tokens match a typed word exactly, or as a beginning when it is the last word being typed.
 * @param tokens the token index
 * @param token the folded word
 * @param asPrefix whether a beginning of a word is enough
 * @returns the ids, each with 0 for an exact word match or 1 for a beginning
 */
function idsForToken(
  tokens: TokenIndex,
  token: string,
  asPrefix: boolean,
): Map<number, 0 | 1> {
  const found: Map<number, 0 | 1> = new Map();
  for (const id of tokens.ids.get(token) ?? []) {
    found.set(id, 0);
  }
  if (asPrefix) {
    const { start, end } = findPrefixRange(tokens.sortedTokens, token);
    for (let position = start; position < end; position += 1) {
      const candidate: string | undefined = tokens.sortedTokens[position];
      if (candidate === undefined || candidate === token) {
        continue;
      }
      for (const id of tokens.ids.get(candidate) ?? []) {
        if (!found.has(id)) {
          found.set(id, 1);
        }
      }
    }
  }
  return found;
}

/**
 * ids that match every word of an english query, with how closely.
 * @param tokens the token index
 * @param queryTokens the folded query words
 * @returns each matching id with the sum of its word match kinds (lower is closer)
 */
function matchAllTokens(
  tokens: TokenIndex,
  queryTokens: string[],
): Map<number, number> {
  let combined: Map<number, number> | undefined;
  queryTokens.forEach((token, position) => {
    const isLast: boolean = position === queryTokens.length - 1;
    const found: Map<number, 0 | 1> = idsForToken(tokens, token, isLast);
    if (combined === undefined) {
      combined = new Map(found);
      return;
    }
    const next: Map<number, number> = new Map();
    for (const [id, closeness] of combined) {
      const add: 0 | 1 | undefined = found.get(id);
      if (add !== undefined) {
        next.set(id, closeness + add);
      }
    }
    combined = next;
  });
  return combined ?? new Map();
}

/** room for the gloss rank inside the rank number, so a closer word match always beats a better gloss */
const GLOSS_RANK_SPAN: number = 10;

/**
 * how well a word's glosses fit the query. a gloss that is exactly the query is best, a gloss that holds every query word
 * is next, and an earlier gloss beats a later one. a word matched only through its transliteration or across glosses is last.
 * @param glosses the word's glosses
 * @param queryTokens the folded query words
 * @returns a rank from 0 (best) to GLOSS_RANK_SPAN - 1
 */
function bestGlossRank(glosses: string[], queryTokens: string[]): number {
  let best: number = GLOSS_RANK_SPAN - 1;
  glosses.forEach((gloss, position) => {
    const glossTokens: string[] = latinTokens(gloss);
    if (
      !queryTokens.every((token) =>
        glossTokens.some((word) => word.startsWith(token)),
      )
    ) {
      return;
    }
    const isExact: boolean =
      glossTokens.length === queryTokens.length &&
      glossTokens.every((word, index) => word === queryTokens[index]);
    best = Math.min(best, position + (isExact ? 0 : 3));
  });
  return best;
}

/**
 * english path: gloss words and transliteration for words, core-idea words for roots.
 * @param data the dictionary
 * @param index the search index
 * @param queryTokens the folded query words
 * @returns ordered word and root ids
 */
function matchEnglish(
  data: DictionaryData,
  index: SearchIndex,
  queryTokens: string[],
): { words: RankedWord[]; rootIds: number[] } {
  const words: RankedWord[] = [];
  for (const [lemmaId, closeness] of matchAllTokens(
    index.lemmaTokens,
    queryTokens,
  )) {
    const lemma = data.lemmas[lemmaId];
    const glosses: string[] = lemma?.glosses ?? [];
    const wholeQuery: string = queryTokens.join(" ");
    words.push({
      isExact:
        glosses.some((gloss) => latinTokens(gloss).join(" ") === wholeQuery) ||
        latinTokens(lemma?.transliteration ?? "").join(" ") === wholeQuery,
      lemmaId,
      // a closer word match first, then how good the best matching gloss is
      rank: closeness * GLOSS_RANK_SPAN + bestGlossRank(glosses, queryTokens),
      // shorter main gloss first, since it is more likely to be the direct meaning
      length: foldLatin(glosses[0] ?? "").length,
    });
  }
  words.sort(compareRankedWords);

  const rootMatches: Map<number, number> = matchAllTokens(
    index.rootTokens,
    queryTokens,
  );
  const rootIds: number[] = [...rootMatches.entries()]
    .sort(
      ([leftId, left], [rightId, right]) => left - right || leftId - rightId,
    )
    .map(([rootId]) => rootId);
  return { words, rootIds };
}

/**
 * the patterns of the matched words, each once, with the word that shows it. used when no pattern matches the query itself.
 * @param data the dictionary
 * @param words the word results in order
 * @returns pattern results in order of first appearance
 */
function patternsOfWords(
  data: DictionaryData,
  words: WordResult[],
): PatternResult[] {
  const seen: Map<number, PatternResult> = new Map();
  for (const word of words) {
    const patternId: number | undefined = data.lemmas[word.lemmaId]?.patternId;
    if (patternId !== undefined && !seen.has(patternId)) {
      seen.set(patternId, { patternId, exampleLemmaId: word.lemmaId });
    }
  }
  return [...seen.values()];
}

/**
 * searches the dictionary. arabic queries are normalised and matched against the forms index and root letters and pattern templates.
 * latin queries are matched against glosses, transliterations and root core ideas. an empty query finds nothing.
 * @param data the loaded dictionary
 * @param index the search index built from it
 * @param rawQuery what the user typed
 * @param filter the group picked with a chip, which is listed up to a larger cap. all lists a few of each.
 * @returns grouped, ordered, capped results with totals
 */
export function searchDictionary(
  data: DictionaryData,
  index: SearchIndex,
  rawQuery: string,
  filter: ResultFilter = "all",
): SearchResults {
  const limits: { words: number; roots: number; patterns: number } = {
    words:
      filter === "words" ? FILTERED_SEARCH_LIMITS.words : SEARCH_LIMITS.words,
    roots:
      filter === "roots" ? FILTERED_SEARCH_LIMITS.roots : SEARCH_LIMITS.roots,
    patterns:
      filter === "patterns"
        ? FILTERED_SEARCH_LIMITS.patterns
        : SEARCH_LIMITS.patterns,
  };
  const query: string = rawQuery.trim();
  if (query === "") {
    return EMPTY_RESULTS;
  }

  let rankedWords: (RankedWord & { matchedForm?: WordResult["matchedForm"] })[];
  let rootIds: number[];
  let patternIds: number[];
  let hitLimit: boolean = false;

  if (ARABIC_LETTER.test(query)) {
    const key: string = normalise(query);
    const arabic = matchArabicWords(data, index, key);
    rankedWords = addAttachedMatches(data, key, arabic.words);
    hitLimit = arabic.hitLimit;
    const compactKey: string = compact(key);
    rootIds = matchRootsByLetters(data, compactKey);
    patternIds = matchPatternsByTemplate(data, compactKey);
  } else {
    const queryTokens: string[] = latinTokens(query);
    if (queryTokens.length === 0) {
      return { ...EMPTY_RESULTS, query };
    }
    const english = matchEnglish(data, index, queryTokens);
    rankedWords = english.words;
    rootIds = english.rootIds;
    patternIds = [];
  }

  const words: WordResult[] = rankedWords.slice(0, limits.words).map((word) => {
    const result: WordResult = { lemmaId: word.lemmaId };
    if ("matchedForm" in word && word.matchedForm !== undefined) {
      result.matchedForm = word.matchedForm;
    }
    return result;
  });

  let patterns: PatternResult[];
  let patternTotal: number;
  let patternsFrom: "query" | "words";
  if (patternIds.length > 0) {
    patternsFrom = "query";
    patternTotal = patternIds.length;
    patterns = patternIds.slice(0, limits.patterns).map((patternId) => {
      const exampleLemmaId: number | undefined =
        data.patterns[patternId]?.exampleIds[0];
      return exampleLemmaId === undefined
        ? { patternId }
        : { patternId, exampleLemmaId };
    });
  } else {
    patternsFrom = "words";
    const fromWords: PatternResult[] = patternsOfWords(
      data,
      rankedWords.slice(0, PATTERN_SOURCE_WORDS),
    );
    patternTotal = fromWords.length;
    patterns = fromWords.slice(0, limits.patterns);
  }

  const exactWord: RankedWord | undefined = rankedWords.find(
    (word) => word.isExact === true,
  );
  return {
    query,
    ...(exactWord === undefined ? {} : { exactLemmaId: exactWord.lemmaId }),
    words,
    wordTotal: rankedWords.length,
    roots: rootIds.slice(0, limits.roots).map((rootId) => ({ rootId })),
    rootTotal: rootIds.length,
    patterns,
    patternTotal,
    patternsFrom,
    totalsAreLowerBounds: hitLimit,
  };
}
