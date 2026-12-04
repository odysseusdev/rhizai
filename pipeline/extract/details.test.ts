import { describe, expect, it } from "vitest";
import { extractDetails, MAX_MORE_MEANINGS } from "./details";
import { parseSourceEntry } from "./source-entry";

/**
 * builds an entry the way the dump has it.
 * @param entry the fields of the dump line
 * @returns the parsed entry
 */
function entryFrom(entry: Record<string, unknown>) {
  return parseSourceEntry(
    { word: "x", lang_code: "ar", pos: "noun", senses: [], ...entry },
    1,
  );
}

describe("more meanings", () => {
  it("keeps the glosses past the first three, in order", () => {
    const entry = entryFrom({
      senses: [
        { glosses: ["a", "b"] },
        { glosses: ["c"] },
        { glosses: ["d", "e"] },
      ],
    });
    expect(extractDetails(entry, "كَاتِب").moreMeanings).toEqual(["d", "e"]);
  });

  it("counts a gloss repeated across senses once, so the first three and the rest never overlap or repeat", () => {
    const entry = entryFrom({
      senses: [
        { glosses: ["note"] },
        { glosses: ["daughter"] },
        { glosses: ["note"] },
        { glosses: ["girl"] },
        { glosses: ["daughter"] },
        { glosses: ["maid"] },
      ],
    });
    expect(extractDetails(entry, "x").moreMeanings).toEqual(["maid"]);
  });

  it("is empty with three glosses or fewer", () => {
    const entry = entryFrom({ senses: [{ glosses: ["a", "b", "c"] }] });
    expect(extractDetails(entry, "كَاتِب").moreMeanings).toEqual([]);
  });

  it("stops at the cap", () => {
    const glosses: string[] = Array.from({ length: 40 }, (_, n) => `g${n}`);
    const entry = entryFrom({ senses: [{ glosses }] });
    expect(extractDetails(entry, "كَاتِب").moreMeanings).toHaveLength(
      MAX_MORE_MEANINGS,
    );
  });
});

describe("etymology", () => {
  it("keeps the text, trimmed and unchanged", () => {
    const entry = entryFrom({
      etymology_text: "  From Proto-Semitic <b>*katab</b>.\n",
    });
    expect(extractDetails(entry, "كَاتِب").etymology).toBe(
      "From Proto-Semitic <b>*katab</b>.",
    );
  });

  it("is left out when there is none or it is blank", () => {
    expect(extractDetails(entryFrom({}), "كَاتِب")).not.toHaveProperty(
      "etymology",
    );
    expect(
      extractDetails(entryFrom({ etymology_text: "   " }), "كَاتِب"),
    ).not.toHaveProperty("etymology");
  });
});

describe("forms of a noun", () => {
  const noun = entryFrom({
    word: "كتاب",
    forms: [
      { form: "كِتَاب", tags: ["canonical", "masculine"] },
      { form: "kitāb", tags: ["romanization"] },
      { form: "كُتُب", tags: ["plural"] },
      { form: "no-table-tags", tags: ["table-tags"] },
      { form: "كِتَابٌ", tags: ["indefinite", "nominative", "singular"] },
      { form: "كُتُبٌ", tags: ["indefinite", "nominative", "plural"] },
      { form: "كُتُبًا", tags: ["accusative", "indefinite", "plural"] },
    ],
  });

  it("keeps the plain plural and drops case and definiteness variants", () => {
    expect(extractDetails(noun, "كِتَاب").forms).toEqual([["كُتُب", "plural"]]);
  });

  it("keeps one form for each label", () => {
    const entry = entryFrom({
      forms: [
        { form: "كُتُب", tags: ["plural"] },
        { form: "أَكْتَاب", tags: ["plural"] },
        { form: "كَاتِبَة", tags: ["feminine"] },
      ],
    });
    expect(extractDetails(entry, "كِتَاب").forms).toEqual([
      ["كُتُب", "plural"],
      ["كَاتِبَة", "feminine"],
    ]);
  });

  it("leaves out the headword itself", () => {
    const entry = entryFrom({
      forms: [{ form: "كَاتِب", tags: ["masculine", "singular"] }],
    });
    expect(extractDetails(entry, "كَاتِب").forms).toEqual([]);
  });

  it("has no forms when the entry lists none", () => {
    expect(extractDetails(entryFrom({}), "كَاتِب").forms).toEqual([]);
  });
});

describe("forms of a verb", () => {
  const verb = entryFrom({
    word: "كتب",
    pos: "verb",
    forms: [
      { form: "كَتَبَ", tags: ["canonical", "form-i"] },
      { form: "يَكْتُبُ", tags: ["non-past"] },
      { form: "كِتَابَة", tags: ["noun-from-verb"] },
      { form: "كَتْب", tags: ["noun-from-verb"] },
      { form: "كَاتِب", tags: ["active", "participle"] },
      { form: "مَكْتُوب", tags: ["participle", "passive"] },
      {
        form: "كَتَبْتُ",
        tags: ["active", "first-person", "masculine", "past", "singular"],
      },
      {
        form: "كَتَبَ",
        tags: ["active", "masculine", "past", "singular", "third-person"],
      },
      {
        form: "يَكْتُبُ",
        tags: [
          "active",
          "imperfective",
          "masculine",
          "non-past",
          "singular",
          "third-person",
        ],
      },
      {
        form: "يَكْتُبَ",
        tags: [
          "active",
          "masculine",
          "singular",
          "subjunctive",
          "third-person",
        ],
      },
      {
        form: "اُكْتُبْ",
        tags: [
          "active",
          "imperative",
          "masculine",
          "second-person",
          "singular",
        ],
      },
      {
        form: "كُتِبَ",
        tags: ["masculine", "passive", "past", "singular", "third-person"],
      },
    ],
  });

  it("keeps the principal parts in a fixed order and nothing else", () => {
    expect(extractDetails(verb, "كَتَبَ").forms).toEqual([
      ["يَكْتُبُ", "present, he"],
      ["اُكْتُبْ", "command, you (masculine)"],
      ["كِتَابَة", "verbal noun"],
      ["كَتْب", "verbal noun"],
      ["كَاتِب", "active participle"],
      ["مَكْتُوب", "passive participle"],
    ]);
  });

  it("does not repeat a form for the same label", () => {
    const presents = extractDetails(verb, "كَتَبَ").forms.filter(
      ([, label]) => label === "present, he",
    );
    expect(presents).toHaveLength(1);
  });

  it("lists the past form when it differs from the headword", () => {
    const entry = entryFrom({
      pos: "verb",
      forms: [
        {
          form: "كَتَبَ",
          tags: ["active", "masculine", "past", "singular", "third-person"],
        },
      ],
    });
    expect(extractDetails(entry, "فَعَلَ").forms).toEqual([["كَتَبَ", "past, he"]]);
  });
});
