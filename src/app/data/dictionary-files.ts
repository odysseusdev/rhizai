import formsUrl from "../../../data/generated/forms.json?url";
import labelsUrl from "../../../data/generated/labels.json?url";
import lemmasUrl from "../../../data/generated/lemmas.json?url";
import patternsUrl from "../../../data/generated/patterns.json?url";
import rootsUrl from "../../../data/generated/roots.json?url";
import type { DictionaryFileName } from "./dictionary-schemas";

/** where each dictionary file is served from. vite hashes the names, so the browser can cache them for good. */
export const DICTIONARY_FILE_URLS: Record<DictionaryFileName, string> = {
  lemmas: lemmasUrl,
  roots: rootsUrl,
  patterns: patternsUrl,
  labels: labelsUrl,
  forms: formsUrl,
};
