import etymologyUrl from "../../../data/generated/etymology.json?url";
import formsUrl from "../../../data/generated/forms.json?url";
import labelsUrl from "../../../data/generated/labels.json?url";
import lemmasUrl from "../../../data/generated/lemmas.json?url";
import moreMeaningsUrl from "../../../data/generated/more-meanings.json?url";
import patternsUrl from "../../../data/generated/patterns.json?url";
import rootsUrl from "../../../data/generated/roots.json?url";
import wordFormsUrl from "../../../data/generated/word-forms.json?url";
import type { DataFileName } from "./dictionary-schemas";

/** where each file is served from. vite hashes the names, so the browser can cache them for good. */
export const DATA_FILE_URLS: Record<DataFileName, string> = {
  lemmas: lemmasUrl,
  roots: rootsUrl,
  patterns: patternsUrl,
  labels: labelsUrl,
  forms: formsUrl,
  // the detail files load only when a row is opened
  moreMeanings: moreMeaningsUrl,
  etymology: etymologyUrl,
  wordForms: wordFormsUrl,
};
