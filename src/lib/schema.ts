/** bump whenever the shape of the generated data changes. the pipeline writes it to the manifest and the app refuses data it does not understand. */
export const SCHEMA_VERSION: number = 1;

/** where a root came from: wiktionary, or the name of the inference method */
export type RootSource = "explicit" | (string & {});

/** lemmas.json entry. a lemma's id is its array index. */
export type Lemma = {
  headword: string;
  partOfSpeech: string;
  /** up to three english glosses */
  glosses: string[];
  transliteration?: string;
  rootId?: number;
  rootSource?: RootSource;
  patternId?: number;
  /** wiktionary page title, for source links */
  pageTitle?: string;
};

/**
 * forms.json: normalised form to its candidate lemmas.
 * labelId is an index into labels.json (e.g. "nominative masculine plural").
 * kept as tuples rather than objects, there are ~290k keys.
 */
export type FormCandidate = [lemmaId: number, labelId?: number];
export type FormsIndex = Record<string, FormCandidate[]>;

/** roots.json entry */
export type Root = {
  /** root letters, e.g. "ك ت ب". this is also the wiktionary page title, for source links. */
  letters: string;
  memberIds: number[];
  /** curated core-idea gloss */
  gloss?: string;
};

/** patterns.json entry */
export type Pattern = {
  /** pattern template, e.g. "فَاعِل" */
  template: string;
  /** curated plain-english meaning */
  meaning: string;
  /** example lemma ids across different roots */
  exampleIds: number[];
};

export type Manifest = {
  /** dump date as calver, e.g. "2026.10.30" */
  dataVersion: string;
  pipelineVersion: string;
  schemaVersion: number;
  source: string;
  licence: string;
};

/** everything the app holds once every dictionary file has loaded, one key per file */
export type DictionaryData = {
  lemmas: Lemma[];
  roots: Root[];
  patterns: Pattern[];
  labels: string[];
  forms: FormsIndex;
};
