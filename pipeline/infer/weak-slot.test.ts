import { describe, expect, it } from "vitest";
import type { ExtractedLemma } from "../extract/lemmas";
import type { InferenceContext } from "./registry";
import { makeVerb } from "./test-helpers";
import { inferWeakSlotRoot } from "./weak-slot";

/**
 * @param attested the roots that count as present on another lemma
 * @returns a stub context
 */
function contextWith(attested: readonly string[]): InferenceContext {
  return {
    explicitRootCount: (rootLetters) =>
      attested.includes(rootLetters) ? 1 : 0,
    verbRootsFor: () => [],
  };
}

describe("inferWeakSlotRoot", () => {
  it("fills a hollow verb's weak slot with the attested option", () => {
    // أَقَامَ is ق ا م, which is ق و م or ق ي م
    const verb: ExtractedLemma = makeVerb("أَقَامَ", "form-iv");
    expect(inferWeakSlotRoot(verb, contextWith(["ق و م"]))).toBe("ق و م");
    expect(inferWeakSlotRoot(verb, contextWith(["ق ي م"]))).toBe("ق ي م");
  });

  it("fills a defective verb's last slot", () => {
    expect(
      inferWeakSlotRoot(makeVerb("أَعْطَى", "form-iv"), contextWith(["ع ط و"])),
    ).toBe("ع ط و");
  });

  it("gives nothing when both letters are attested", () => {
    expect(
      inferWeakSlotRoot(
        makeVerb("أَقَامَ", "form-iv"),
        contextWith(["ق و م", "ق ي م"]),
      ),
    ).toBeNull();
  });

  it("gives nothing when neither letter is attested", () => {
    expect(
      inferWeakSlotRoot(makeVerb("أَقَامَ", "form-iv"), contextWith([])),
    ).toBeNull();
  });

  it("gives nothing for a stem with no hidden letter", () => {
    expect(
      inferWeakSlotRoot(makeVerb("أَكْتَبَ", "form-iv"), contextWith(["ك ت ب"])),
    ).toBeNull();
  });

  it("gives nothing for form I, which is left to the clear-vowel method", () => {
    expect(
      inferWeakSlotRoot(makeVerb("قَامَ", "form-i"), contextWith(["ق و م"])),
    ).toBeNull();
  });

  it("gives nothing for a word that is not a verb", () => {
    const noun: ExtractedLemma = {
      ...makeVerb("أَقَامَ", "form-iv"),
      partOfSpeech: "noun",
    };
    expect(inferWeakSlotRoot(noun, contextWith(["ق و م"]))).toBeNull();
  });
});
