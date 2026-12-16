import { normalise } from "../../src/lib/arabic/normalise";
import type { LabelledForm } from "../../src/lib/schema";
import { MAX_GLOSSES } from "./lemmas";
import { entryGlosses, type SourceEntry } from "./source-entry";

/** the most extra meanings kept past the first three, so one very long entry cannot bloat the file */
export const MAX_MORE_MEANINGS: number = 10;

/** the extra detail a word can have, which the app shows in the rows on the word view */
export type LemmaDetails = {
  /** meanings past the first three, in order */
  moreMeanings: string[];
  /** the etymology text as the dump words it */
  etymology?: string;
  /** the forms a learner uses, each with its vowels and a plain label */
  forms: LabelledForm[];
};

/**
 * tags a noun or adjective form row may have and still be a citation form.
 * a row with any other tag (case, definiteness, table internals, `canonical`) is left out.
 */
const CITATION_FORM_TAGS: ReadonlySet<string> = new Set([
  "singular",
  "dual",
  "plural",
  "feminine",
  "masculine",
  "collective",
  "singulative",
  "comparative",
  "superlative",
  "elative",
]);

/** the order verb parts are listed in */
const VERB_PART_ORDER: readonly string[] = [
  "past, he",
  "present, he",
  "command, you (masculine)",
  "verbal noun",
  "active participle",
  "passive participle",
];

/**
 * names the verb part a form row is, if it is one a learner needs.
 * the principal parts are the past and present with "he", the command to a man, the verbal noun and the two participles.
 * @param tags the row's tags
 * @returns the plain label, or null when the row is not a principal part
 */
function verbPartLabel(tags: string[]): string | null {
  /**
   * @param tag a tag to look for
   * @returns whether the row has it
   */
  function has(tag: string): boolean {
    return tags.includes(tag);
  }
  if (has("noun-from-verb") || has("verbal-noun")) {
    return "verbal noun";
  }
  if (has("participle")) {
    return has("passive") ? "passive participle" : "active participle";
  }
  if (has("passive")) {
    return null;
  }
  const isHe: boolean =
    has("third-person") && has("singular") && has("masculine");
  if (has("past") && isHe) {
    return "past, he";
  }
  // the dump also has a short row tagged only `non-past`, which is the same form as he
  if (
    has("non-past") &&
    (isHe || (tags.length === 1 && !has("subjunctive") && !has("jussive")))
  ) {
    return "present, he";
  }
  if (
    has("imperative") &&
    has("second-person") &&
    has("singular") &&
    has("masculine")
  ) {
    return "command, you (masculine)";
  }
  return null;
}

/**
 * names a noun or adjective form row, when it is a citation form.
 * @param tags the row's tags
 * @returns the plain label such as "plural", or null when the row has tags that are not citation tags
 */
function citationFormLabel(tags: string[]): string | null {
  if (tags.length === 0 || !tags.every((tag) => CITATION_FORM_TAGS.has(tag))) {
    return null;
  }
  return tags.join(" ");
}

/**
 * picks the forms to keep for a word: for a verb its principal parts, for anything else one form for each label.
 * the headword itself is left out, since it is already the heading.
 * @param entry the dump entry
 * @param headword the word's vocalised headword
 * @returns the forms with plain labels, in a fixed order
 */
function pickForms(entry: SourceEntry, headword: string): LabelledForm[] {
  const isVerb: boolean = entry.partOfSpeech === "verb";
  const headwordKey: string = normalise(headword);
  const kept: LabelledForm[] = [];
  const seen: Set<string> = new Set();

  for (const row of entry.forms) {
    if (normalise(row.form) === headwordKey && !isVerb) {
      continue;
    }
    const label: string | null = isVerb
      ? verbPartLabel(row.tags)
      : citationFormLabel(row.tags);
    if (label === null || row.form === headword) {
      continue;
    }
    // a verb has several verbal nouns, so each distinct one is kept. otherwise the first form for a label is the plain one.
    const key: string =
      label === "verbal noun" ? `${label}|${row.form}` : label;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    kept.push([row.form, label]);
  }

  if (isVerb) {
    kept.sort(
      (left, right) =>
        VERB_PART_ORDER.indexOf(left[1]) - VERB_PART_ORDER.indexOf(right[1]),
    );
  }
  return kept;
}

/**
 * works out the extra detail for a word from its dump entry.
 * @param entry the dump entry
 * @param headword the word's vocalised headword
 * @returns the extra meanings, the etymology and the forms, each empty or left out when the entry has none
 */
export function extractDetails(
  entry: SourceEntry,
  headword: string,
): LemmaDetails {
  const glosses: string[] = entryGlosses(entry);
  return {
    moreMeanings: glosses.slice(MAX_GLOSSES, MAX_GLOSSES + MAX_MORE_MEANINGS),
    ...(entry.etymologyText === undefined
      ? {}
      : { etymology: entry.etymologyText }),
    forms: pickForms(entry, headword),
  };
}
