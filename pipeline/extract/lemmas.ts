import { normalise } from "../../src/lib/arabic/normalise";
import type { Lemma } from "../../src/lib/schema";
import { streamDump } from "../stream";
import {
  parseSourceEntry,
  type SourceEntry,
  type SourceForm,
} from "./source-entry";

/** the most glosses kept per lemma */
export const MAX_GLOSSES: number = 3;

/** sense tags that mark a derived word (verbal noun, participle) rather than an inflected form */
const DERIVED_TAGS: ReadonlySet<string> = new Set([
  "noun-from-verb",
  "participle",
]);

/** a lemma plus the source fields later steps (forms, roots, patterns) still need */
export type ExtractedLemma = Lemma & {
  /** the wiktionary page title as it appears in the dump */
  sourceWord: string;
  /** the source entry, kept for the forms, root and pattern steps */
  entry: SourceEntry;
  /** root letters separated by spaces, e.g. "ك ت ب", set by the explicit and inference steps */
  rootLetters?: string;
};

/**
 * decides whether an entry is only an inflected form of another word.
 * verbal nouns and participles also point at a verb but are derived words, so they stay.
 * @param entry a cut-down dump entry
 * @returns true when every glossed sense is a form-of and none is derived
 */
function isFormOnly(entry: SourceEntry): boolean {
  const glossed = entry.senses.filter((sense) => sense.glosses.length > 0);
  if (glossed.length === 0) {
    return false;
  }
  const everySenseIsFormOf: boolean = glossed.every((sense) => sense.isFormOf);
  const anyDerived: boolean = glossed.some((sense) =>
    sense.tags.some((tag) => DERIVED_TAGS.has(tag)),
  );
  return everySenseIsFormOf && !anyDerived;
}

/**
 * turns a dump entry into a lemma, or drops it.
 * entries with no english gloss and entries that are only an inflected form are dropped.
 * @param entry a cut-down dump entry
 * @returns the lemma, or null when the entry is not a lemma
 */
export function extractLemma(entry: SourceEntry): ExtractedLemma | null {
  const glosses: string[] = entry.senses.flatMap((sense) => sense.glosses);
  if (glosses.length === 0 || isFormOnly(entry)) {
    return null;
  }

  const canonical: SourceForm | undefined = entry.forms.find((form) =>
    form.tags.includes("canonical"),
  );
  const romanisation: SourceForm | undefined = entry.forms.find((form) =>
    form.tags.includes("romanization"),
  );

  return {
    headword: canonical?.form ?? entry.word,
    partOfSpeech: entry.partOfSpeech,
    glosses: glosses.slice(0, MAX_GLOSSES),
    ...(romanisation === undefined
      ? {}
      : { transliteration: romanisation.form }),
    sourceWord: entry.word,
    entry,
  };
}

/**
 * puts lemmas in the output order: normalised headword, then part of speech, then source order.
 * a lemma's id is its position in this order.
 * @param lemmas lemmas in any order
 * @returns a new array in the stable output order
 */
export function sortLemmas(lemmas: ExtractedLemma[]): ExtractedLemma[] {
  return [...lemmas].sort((left, right) => {
    const byWord: number = compareText(
      normalise(left.headword),
      normalise(right.headword),
    );
    if (byWord !== 0) {
      return byWord;
    }
    const byPos: number = compareText(left.partOfSpeech, right.partOfSpeech);
    if (byPos !== 0) {
      return byPos;
    }
    return left.entry.sourceLine - right.entry.sourceLine;
  });
}

/**
 * compares strings by code unit, so order never depends on the machine's locale.
 * @param left first string
 * @param right second string
 * @returns negative, zero or positive, like a sort comparator
 */
export function compareText(left: string, right: string): number {
  if (left < right) {
    return -1;
  }
  return left > right ? 1 : 0;
}

/**
 * streams the dump and keeps only the lemmas, so the whole file is never in memory.
 * @param filePath path to the jsonl dump
 * @returns the lemmas in output order
 * @throws {DumpFileError} when the dump is missing
 * @throws {DumpLineError} when a line is not valid json
 * @throws {DumpFormatError} when a line is not shaped like an entry
 */
export async function extractLemmasFromDump(
  filePath: string,
): Promise<ExtractedLemma[]> {
  const lemmas: ExtractedLemma[] = [];
  for await (const { lineNumber, value } of streamDump(filePath)) {
    const lemma: ExtractedLemma | null = extractLemma(
      parseSourceEntry(value, lineNumber),
    );
    if (lemma !== null) {
      lemmas.push(lemma);
    }
  }
  return sortLemmas(lemmas);
}
