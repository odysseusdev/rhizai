import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  DETAIL_FILES,
  DETAIL_FLAGS,
  type EtymologyFile,
  type Lemma,
  type Manifest,
  type MoreMeaningsFile,
  type Pattern,
  type Root,
  type WordFormsFile,
} from "../../src/lib/schema";
import type { LemmaDetails } from "../extract/details";
import type { BuiltFormsIndex } from "../extract/forms";
import type { ExtractedLemma } from "../extract/lemmas";
import { renderManifest } from "./manifest";

/**
 * which detail files hold something for a word, as the bits of `DETAIL_FLAGS`.
 * @param details the word's details
 * @returns the flags, 0 when there is nothing
 */
export function detailFlagsOf(details: LemmaDetails): number {
  return (
    (details.moreMeanings.length > 0 ? DETAIL_FLAGS.moreMeanings : 0) |
    (details.etymology === undefined ? 0 : DETAIL_FLAGS.etymology) |
    (details.forms.length > 0 ? DETAIL_FLAGS.forms : 0)
  );
}

/**
 * strips the pipeline-only fields so just the shipped lemma shape is left.
 * @param lemma an extracted lemma
 * @param details the word's details, which set its flags
 * @returns the lemma as it is written to lemmas.json
 */
export function toLemma(lemma: ExtractedLemma, details?: LemmaDetails): Lemma {
  const {
    sourceWord,
    entry: _entry,
    rootLetters: _rootLetters,
    ...shipped
  } = lemma;
  const detailFlags: number =
    details === undefined ? 0 : detailFlagsOf(details);
  return {
    ...shipped,
    pageTitle: sourceWord,
    ...(detailFlags === 0 ? {} : { detailFlags }),
  };
}

/**
 * renders the three detail files, each keyed by lemma id and holding only the words that have something for it.
 * @param details each lemma's details, a lemma's id is its position
 * @returns file name to file text
 */
export function renderDetailFiles(
  details: readonly LemmaDetails[],
): Record<string, string> {
  const moreMeanings: MoreMeaningsFile = {};
  const etymology: EtymologyFile = {};
  const forms: WordFormsFile = {};
  details.forEach((entry, lemmaId) => {
    if (entry.moreMeanings.length > 0) {
      moreMeanings[String(lemmaId)] = entry.moreMeanings;
    }
    if (entry.etymology !== undefined) {
      etymology[String(lemmaId)] = entry.etymology;
    }
    if (entry.forms.length > 0) {
      forms[String(lemmaId)] = entry.forms;
    }
  });
  return {
    [DETAIL_FILES.moreMeanings]: formatObjectLines(moreMeanings),
    [DETAIL_FILES.etymology]: formatObjectLines(etymology),
    [DETAIL_FILES.wordForms]: formatObjectLines(forms),
  };
}

/**
 * writes an array with one item per line, so a data refresh shows as a readable git diff.
 * @param items the array items
 * @returns json text ending in a newline
 */
export function formatArrayLines(items: readonly unknown[]): string {
  if (items.length === 0) {
    return "[]\n";
  }
  return `[\n${items.map((item) => `  ${JSON.stringify(item)}`).join(",\n")}\n]\n`;
}

/**
 * writes an object with one key per line. key order is the order given, so callers sort first.
 * @param record the object to write
 * @returns json text ending in a newline
 */
export function formatObjectLines(record: Record<string, unknown>): string {
  const entries: [string, unknown][] = Object.entries(record);
  if (entries.length === 0) {
    return "{}\n";
  }
  const lines: string[] = entries.map(
    ([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`,
  );
  return `{\n${lines.join(",\n")}\n}\n`;
}

/**
 * renders the lemma, forms and label files as text, without writing anything.
 * @param lemmas lemmas in output order
 * @param forms the forms index and its labels
 * @param details each lemma's details, which set the flags in lemmas.json
 * @returns file name to file text
 */
export function renderLemmaAndFormFiles(
  lemmas: ExtractedLemma[],
  forms: BuiltFormsIndex,
  details: readonly LemmaDetails[] = [],
): Record<string, string> {
  return {
    "lemmas.json": formatArrayLines(
      lemmas.map((lemma, lemmaId) => toLemma(lemma, details[lemmaId])),
    ),
    "forms.json": formatObjectLines(forms.index),
    "labels.json": formatArrayLines(forms.labels),
  };
}

/**
 * writes already-rendered files into a directory, creating it if needed.
 * rendering happens first, so a failure while building never leaves half the files written.
 * @param outDir the directory to write into
 * @param files file name to file text
 */
export async function writeFiles(
  outDir: string,
  files: Record<string, string>,
): Promise<void> {
  await mkdir(outDir, { recursive: true });
  for (const [name, text] of Object.entries(files)) {
    await writeFile(join(outDir, name), text);
  }
}

/**
 * renders every file of the dataset as text, without writing anything.
 * @param input the lemmas, forms index, details, roots, patterns and manifest
 * @returns file name to file text, in a fixed order
 */
export function renderDataset(input: {
  lemmas: ExtractedLemma[];
  forms: BuiltFormsIndex;
  details: readonly LemmaDetails[];
  roots: Root[];
  patterns: Pattern[];
  manifest: Manifest;
}): Record<string, string> {
  return {
    ...renderLemmaAndFormFiles(input.lemmas, input.forms, input.details),
    ...renderDetailFiles(input.details),
    "roots.json": formatArrayLines(input.roots),
    "patterns.json": formatArrayLines(input.patterns),
    "manifest.json": renderManifest(input.manifest),
  };
}
