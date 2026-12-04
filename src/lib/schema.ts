/** bump whenever the shape of the generated data changes. the pipeline writes it to the manifest and the app refuses data it does not understand. */
export const SCHEMA_VERSION: number = 2;

/** which detail files hold something for a lemma, as bits of `Lemma.detailFlags`. the app shows a row for each flag set. */
export const DETAIL_FLAGS = {
  moreMeanings: 1,
  etymology: 2,
  forms: 4,
} as const;

/** the detail files and their names. each loads when its row is opened, so none is part of the search dataset. */
export const DETAIL_FILES = {
  moreMeanings: "more-meanings.json",
  etymology: "etymology.json",
  wordForms: "word-forms.json",
} as const;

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
  /** which detail files hold something for this word (see `DETAIL_FLAGS`). left out when there is nothing. */
  detailFlags?: number;
};

/** a form of a word with its plain label, for example `["كُتُب", "plural"]` */
export type LabelledForm = [form: string, label: string];

/** more-meanings.json: lemma id (as a string key) to the meanings past the first three */
export type MoreMeaningsFile = Record<string, string[]>;

/** etymology.json: lemma id to the etymology text */
export type EtymologyFile = Record<string, string>;

/** word-forms.json: lemma id to the word's forms with vowels and labels */
export type WordFormsFile = Record<string, LabelledForm[]>;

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

/** the detail files, one key per file. each loads on its own when its row is opened. */
export type DetailData = {
  moreMeanings: MoreMeaningsFile;
  etymology: EtymologyFile;
  wordForms: WordFormsFile;
};

/** everything the app holds once every dictionary file has loaded, one key per file */
export type DictionaryData = {
  lemmas: Lemma[];
  roots: Root[];
  patterns: Pattern[];
  labels: string[];
  forms: FormsIndex;
};
