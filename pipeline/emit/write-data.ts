import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Lemma, Manifest, Pattern, Root } from "../../src/lib/schema";
import type { BuiltFormsIndex } from "../extract/forms";
import type { ExtractedLemma } from "../extract/lemmas";
import { renderManifest } from "./manifest";

/**
 * strips the pipeline-only fields so just the shipped lemma shape is left.
 * @param lemma an extracted lemma
 * @returns the lemma as it is written to lemmas.json
 */
export function toLemma(lemma: ExtractedLemma): Lemma {
  const {
    sourceWord,
    entry: _entry,
    rootLetters: _rootLetters,
    ...shipped
  } = lemma;
  return { ...shipped, pageTitle: sourceWord };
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
 * @returns file name to file text
 */
export function renderLemmaAndFormFiles(
  lemmas: ExtractedLemma[],
  forms: BuiltFormsIndex,
): Record<string, string> {
  return {
    "lemmas.json": formatArrayLines(lemmas.map(toLemma)),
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
 * @param input the lemmas, forms index, roots, patterns and manifest
 * @returns file name to file text, in a fixed order
 */
export function renderDataset(input: {
  lemmas: ExtractedLemma[];
  forms: BuiltFormsIndex;
  roots: Root[];
  patterns: Pattern[];
  manifest: Manifest;
}): Record<string, string> {
  return {
    ...renderLemmaAndFormFiles(input.lemmas, input.forms),
    "roots.json": formatArrayLines(input.roots),
    "patterns.json": formatArrayLines(input.patterns),
    "manifest.json": renderManifest(input.manifest),
  };
}
