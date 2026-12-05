import { normalise } from "./arabic/normalise";
import type { DictionaryData } from "./schema";

/** where a mention of arabic in text should lead */
export type ArabicLinkTarget =
  | { kind: "word"; lemmaId: number }
  | { kind: "search"; text: string };

/** a stretch of arabic text, with where it leads when it leads anywhere */
export type LinkedSegment = { text: string; target?: ArabicLinkTarget };

/** every word, found by its spelling as written and by its spelling without vowels */
type SpellingLookups = {
  exact: Map<string, number[]>;
  bare: Map<string, number[]>;
};

/** the lookups for each dictionary, built the first time they are needed */
const lookupCache: WeakMap<DictionaryData, SpellingLookups> = new WeakMap();

/** fewest letters a mention needs to be worth linking, so a lone letter such as a letter name never is */
const MIN_LETTERS = 2;

/**
 * adds a word to a lookup under a spelling.
 * @param lookup the lookup
 * @param spelling the spelling
 * @param lemmaId the word
 */
function addSpelling(
  lookup: Map<string, number[]>,
  spelling: string,
  lemmaId: number,
): void {
  const ids: number[] | undefined = lookup.get(spelling);
  if (ids === undefined) {
    lookup.set(spelling, [lemmaId]);
  } else {
    ids.push(lemmaId);
  }
}

/**
 * finds the lookups for a dictionary, building them once.
 * @param data the dictionary
 * @returns the lookups
 */
function lookupsFor(data: DictionaryData): SpellingLookups {
  const cached: SpellingLookups | undefined = lookupCache.get(data);
  if (cached !== undefined) {
    return cached;
  }
  const lookups: SpellingLookups = { exact: new Map(), bare: new Map() };
  data.lemmas.forEach((lemma, lemmaId) => {
    addSpelling(lookups.exact, lemma.headword, lemmaId);
    addSpelling(lookups.bare, normalise(lemma.headword), lemmaId);
  });
  lookupCache.set(data, lookups);
  return lookups;
}

/**
 * works out where arabic mentioned in a word's text should lead. the word whose spelling is exactly the text, vowels as written, wins;
 * failing that the one word with that spelling without vowels. when several words share it, or it is only an inflected form,
 * it leads to the search results for the text. a lone letter, the word's own spelling and anything not in the dictionary lead nowhere.
 * @param data the dictionary
 * @param text the arabic as written in the text
 * @param fromLemmaId the word whose page the text is on, which never links to itself
 * @returns where it leads, or undefined when it should stay plain
 */
export function resolveArabicLink(
  data: DictionaryData,
  text: string,
  fromLemmaId?: number,
): ArabicLinkTarget | undefined {
  const written: string = text.trim();
  const key: string = normalise(written);
  if (key.replace(/\s/g, "").length < MIN_LETTERS) {
    return undefined;
  }
  const { exact, bare } = lookupsFor(data);
  const exactIds: number[] = exact.get(written) ?? [];
  const ids: number[] =
    exactIds.length === 1 ? exactIds : (bare.get(key) ?? []);
  const only: number | undefined = ids.length === 1 ? ids[0] : undefined;
  if (only !== undefined) {
    return only === fromLemmaId ? undefined : { kind: "word", lemmaId: only };
  }
  const formIds: number[] = (data.forms[key] ?? []).map(([lemmaId]) => lemmaId);
  if (formIds.length === 0 || formIds.every((id) => id === fromLemmaId)) {
    return undefined;
  }
  return { kind: "search", text: written };
}

/**
 * cuts a run of arabic into the pieces that link and the pieces that do not. the whole run is tried first. when it leads nowhere and it
 * is a phrase, each word is tried on its own and the spaces stay plain text.
 * @param data the dictionary
 * @param run a run of arabic, possibly several words
 * @param fromLemmaId the word whose page the text is on
 * @returns the pieces in order, which join back to the run
 */
export function linkArabicRun(
  data: DictionaryData,
  run: string,
  fromLemmaId?: number,
): LinkedSegment[] {
  const whole: ArabicLinkTarget | undefined = resolveArabicLink(
    data,
    run,
    fromLemmaId,
  );
  if (whole !== undefined || !/\s/.test(run)) {
    return whole === undefined
      ? [{ text: run }]
      : [{ text: run, target: whole }];
  }
  const pieces: LinkedSegment[] = run
    .split(/(\s+)/)
    .filter((piece) => piece !== "")
    .map((piece) => {
      const target: ArabicLinkTarget | undefined = /\s/.test(piece)
        ? undefined
        : resolveArabicLink(data, piece, fromLemmaId);
      return target === undefined ? { text: piece } : { text: piece, target };
    });
  if (pieces.every((piece) => piece.target === undefined)) {
    return [{ text: run }];
  }
  return pieces;
}
