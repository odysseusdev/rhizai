import { describe, expect, it } from "vitest";
import type { ExtractedLemma } from "../extract/lemmas";
import { inferClearVowelRoot } from "./clear-vowel";
import { makeVerb } from "./test-helpers";

/**
 * @param past the vocalised past tense
 * @param nonPast the vocalised non-past form, or null for none
 * @param formTag the form tag
 * @returns a verb with a non-past row
 */
function verbWithNonPast(
  past: string,
  nonPast: string | null,
  formTag = "form-i",
): ExtractedLemma {
  return makeVerb(
    past,
    formTag,
    nonPast === null ? [] : [{ form: nonPast, tags: ["non-past"] }],
  );
}

describe("inferClearVowelRoot", () => {
  it.each([
    ["قَالَ", "يَقُولُ", "ق و ل"],
    ["بَاعَ", "يَبِيعُ", "ب ي ع"],
    ["دَعَا", "يَدْعُو", "د ع و"],
    ["رَمَى", "يَرْمِي", "ر م ي"],
    ["جَاءَ", "يَجِيءُ", "ج ي ء"],
  ])("reads the weak letter of %s from %s", (past, nonPast, root) => {
    expect(inferClearVowelRoot(verbWithNonPast(past, nonPast))).toBe(root);
  });

  it("gives nothing when the non-past vowel is not clear", () => {
    // خَافَ is خ و ف but its non-past has a plain alef
    expect(inferClearVowelRoot(verbWithNonPast("خَافَ", "يَخَافُ"))).toBeNull();
    expect(inferClearVowelRoot(verbWithNonPast("رَضِيَ", "يَرْضَى"))).toBeNull();
  });

  it("gives nothing without a non-past row", () => {
    expect(inferClearVowelRoot(verbWithNonPast("قَالَ", null))).toBeNull();
  });

  it("gives nothing when the non-past does not agree with the past", () => {
    expect(inferClearVowelRoot(verbWithNonPast("قَالَ", "يَكْتُبُ"))).toBeNull();
  });

  it("only reads form I verbs", () => {
    expect(
      inferClearVowelRoot(verbWithNonPast("أَقَامَ", "يُقِيمُ", "form-iv")),
    ).toBeNull();
  });
});
