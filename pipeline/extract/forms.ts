import { normalise } from "../../src/lib/arabic/normalise";
import type { FormCandidate, FormsIndex } from "../../src/lib/schema";
import { compareText, type ExtractedLemma } from "./lemmas";

/** form tags that describe the row or the declension table, not the meaning, so they never make a label */
const NON_LABEL_TAGS: ReadonlySet<string> = new Set([
  "canonical",
  "romanization",
  "table-tags",
  "inflection-template",
  "class",
  "triptote",
  "diptote",
  "sound-form",
  "broken-form",
  "informal",
  "unknown",
  // case and definiteness: one unvocalised key often has all of them, and they bloat the index
  // for little use to a learner who searched an unvocalised form
  "nominative",
  "genitive",
  "accusative",
  "oblique",
  "definite",
  "indefinite",
  "construct",
  "long-construct",
  // redundant or default verb tags: perfective is past, imperfective is non-past
  "perfective",
  "imperfective",
  "active",
  "indicative",
]);

/** tag prefixes that are table internals: `ar-infl-a`, `error-unrecognized-form`, `form-i` */
const NON_LABEL_PREFIXES: readonly string[] = ["ar-infl-", "error-", "form-"];

/** a form is only indexed if it has at least one arabic-script letter, which drops romanisation and junk rows */
const ARABIC_LETTER: RegExp = /[ء-ي]/;

/** the forms index plus the label table its label ids point into */
export type BuiltFormsIndex = {
  index: FormsIndex;
  /** label text by id, sorted so ids stay stable between refreshes */
  labels: string[];
};

/**
 * builds the label text for a form row, e.g. `nominative masculine plural`.
 * @param tags the row's tags
 * @returns the label, or null when no tag describes the inflection
 */
function labelFor(tags: string[]): string | null {
  const parts: string[] = tags.filter(
    (tag) =>
      !NON_LABEL_TAGS.has(tag) &&
      !NON_LABEL_PREFIXES.some((prefix) => tag.startsWith(prefix)),
  );
  return parts.length === 0 ? null : parts.join(" ");
}

/**
 * builds the forms index from each lemma's own forms, keyed by normalised form.
 * a lemma's headword is indexed too (with no label), so a lemma can be found by itself.
 * a form shared by several lemmas keeps every candidate.
 * @param lemmas lemmas in output order, a lemma's id is its position
 * @returns the index and its label table
 */
export function buildFormsIndex(lemmas: ExtractedLemma[]): BuiltFormsIndex {
  const raw: Map<
    string,
    { lemmaId: number; label: string | null; isHeadword: boolean }[]
  > = new Map();

  /**
   * @param form the arabic form
   * @param lemmaId the lemma it belongs to
   * @param label its label, or null
   * @param isHeadword true for the lemma's own headword, which is a reading with no label
   */
  function add(
    form: string,
    lemmaId: number,
    label: string | null,
    isHeadword = false,
  ): void {
    const key: string = normalise(form);
    const candidates = raw.get(key) ?? [];
    candidates.push({ lemmaId, label, isHeadword });
    raw.set(key, candidates);
  }

  lemmas.forEach((lemma, lemmaId) => {
    add(lemma.headword, lemmaId, null, true);
    for (const form of lemma.entry.forms) {
      if (form.tags.includes("canonical") || !ARABIC_LETTER.test(form.form)) {
        continue;
      }
      add(form.form, lemmaId, labelFor(form.tags));
    }
  });

  // a label is kept only when the lemma has exactly one reading for that key.
  // unvocalised forms are often several things at once (كتبت is first, second and third person),
  // and showing one of them would mislead.
  const index: FormsIndex = {};
  const usedLabels: Set<string> = new Set();
  const resolved: Map<string, [lemmaId: number, label: string | null][]> =
    new Map();
  for (const key of [...raw.keys()].sort(compareText)) {
    const byLemma: Map<number, Set<string>> = new Map();
    for (const { lemmaId, label, isHeadword } of raw.get(key) ?? []) {
      const readings = byLemma.get(lemmaId) ?? new Set();
      if (label !== null) {
        readings.add(label);
      } else if (isHeadword) {
        // the headword is itself a reading, so a form that looks the same must not label it (a plural that spells like the singular)
        readings.add("");
      }
      byLemma.set(lemmaId, readings);
    }
    const candidates: [number, string | null][] = [];
    for (const lemmaId of [...byLemma.keys()].sort(
      (left, right) => left - right,
    )) {
      const readings: string[] = [...(byLemma.get(lemmaId) ?? [])];
      const label: string | null =
        readings.length === 1 && readings[0] !== ""
          ? (readings[0] ?? null)
          : null;
      if (label !== null) {
        usedLabels.add(label);
      }
      candidates.push([lemmaId, label]);
    }
    resolved.set(key, candidates);
  }

  const labels: string[] = [...usedLabels].sort(compareText);
  const labelIds: Map<string, number> = new Map(
    labels.map((label, id) => [label, id]),
  );
  for (const [key, candidates] of resolved) {
    index[key] = candidates.map(([lemmaId, label]): FormCandidate => {
      const labelId: number | undefined =
        label === null ? undefined : labelIds.get(label);
      return labelId === undefined ? [lemmaId] : [lemmaId, labelId];
    });
  }
  return { index, labels };
}
