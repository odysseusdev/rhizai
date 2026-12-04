import { describe, expect, it } from "vitest";
import type { ExtractedLemma } from "../extract/lemmas";
import { inferVerbFormRoot } from "./verb-forms";

/**
 * @param headword the vocalised past tense
 * @param formTag the form tag on the canonical form, or null for none
 * @param partOfSpeech the part of speech
 * @returns a minimal verb lemma
 */
function verb(
  headword: string,
  formTag: string | null,
  partOfSpeech = "verb",
): ExtractedLemma {
  return {
    headword,
    partOfSpeech,
    glosses: ["x"],
    sourceWord: headword,
    entry: {
      word: headword,
      partOfSpeech,
      senses: [],
      forms: [
        {
          form: headword,
          tags: formTag === null ? ["canonical"] : ["canonical", formTag],
        },
      ],
      etymologyTemplates: [],
      headTemplates: [],
      sourceLine: 1,
    },
  };
}

describe("inferVerbFormRoot", () => {
  it.each([
    ["I", "كَتَبَ", "form-i", "ك ت ب"],
    ["II", "دَرَّسَ", "form-ii", "د ر س"],
    ["III", "كَاتَبَ", "form-iii", "ك ت ب"],
    ["IV", "أَكْتَبَ", "form-iv", "ك ت ب"],
    ["V", "تَعَلَّمَ", "form-v", "ع ل م"],
    ["VI", "تَكَاتَبَ", "form-vi", "ك ت ب"],
    ["VII", "اِنْكَتَبَ", "form-vii", "ك ت ب"],
    ["VIII", "اِقْتَرَبَ", "form-viii", "ق ر ب"],
    ["IX", "اِحْمَرَّ", "form-ix", "ح م ر"],
    ["X", "اِسْتَخْرَجَ", "form-x", "خ ر ج"],
  ])("reads the root of a form %s verb", (_name, headword, tag, root) => {
    expect(inferVerbFormRoot(verb(headword, tag))).toBe(root);
  });

  it("writes a hamza on any seat as the root letter hamza", () => {
    expect(inferVerbFormRoot(verb("أَكَلَ", "form-i"))).toBe("ء ك ل");
    expect(inferVerbFormRoot(verb("سَأَلَ", "form-i"))).toBe("س ء ل");
  });

  it("doubles the last letter of a geminate verb", () => {
    expect(inferVerbFormRoot(verb("مَدَّ", "form-i"))).toBe("م د د");
    expect(inferVerbFormRoot(verb("أَحَبَّ", "form-iv"))).toBe("ح ب ب");
  });

  it("gives nothing for a weak stem it cannot settle", () => {
    expect(inferVerbFormRoot(verb("قَامَ", "form-i"))).toBeNull();
    expect(inferVerbFormRoot(verb("رَمَى", "form-i"))).toBeNull();
  });

  it("gives nothing when the shape does not fit the form tag", () => {
    expect(inferVerbFormRoot(verb("كَتَبَ", "form-x"))).toBeNull();
    expect(inferVerbFormRoot(verb("كَتَبَ", "form-iii"))).toBeNull();
  });

  it("gives nothing for a verb with no form tag, a quadriliteral, or a non-verb", () => {
    expect(inferVerbFormRoot(verb("كَتَبَ", null))).toBeNull();
    expect(inferVerbFormRoot(verb("تَرْجَمَ", "form-iq"))).toBeNull();
    expect(inferVerbFormRoot(verb("كَتَبَ", "form-i", "noun"))).toBeNull();
  });
});
