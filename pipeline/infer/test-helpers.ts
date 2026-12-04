import type { ExtractedLemma } from "../extract/lemmas";
import type { SourceForm } from "../extract/source-entry";

/**
 * @param headword the vocalised past tense
 * @param formTag the form tag on the canonical form
 * @param extraForms any other form rows
 * @returns a minimal verb lemma
 */
export function makeVerb(
  headword: string,
  formTag: string,
  extraForms: SourceForm[] = [],
): ExtractedLemma {
  return {
    headword,
    partOfSpeech: "verb",
    glosses: ["x"],
    sourceWord: headword,
    entry: {
      word: headword,
      partOfSpeech: "verb",
      senses: [],
      forms: [{ form: headword, tags: ["canonical", formTag] }, ...extraForms],
      etymologyTemplates: [],
      headTemplates: [],
      sourceLine: 1,
    },
  };
}
