import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  type CuratedPatternError,
  loadCuratedPatterns,
  validateCuratedPatterns,
} from "./curated";

const CURATED_PATH: string = join(
  import.meta.dirname,
  "..",
  "..",
  "data",
  "curated",
  "patterns.json",
);

/**
 * @param value what to validate
 * @returns the problems the validator reports
 */
function problemsFor(value: unknown): string[] {
  try {
    validateCuratedPatterns(value);
  } catch (error) {
    return (error as CuratedPatternError).problems;
  }
  return [];
}

describe("validateCuratedPatterns", () => {
  it("accepts a noun entry and a verb entry", () => {
    const patterns = validateCuratedPatterns([
      { template: "فَاعِل", nounTemplate: "فاعل", meaning: " the doer " },
      { template: "فَعَّلَ", verbForm: "form-ii", meaning: "make it happen" },
    ]);
    expect(patterns).toEqual([
      {
        template: "فَاعِل",
        meaning: "the doer",
        match: { kind: "noun", templateId: "فاعل" },
      },
      {
        template: "فَعَّلَ",
        meaning: "make it happen",
        match: { kind: "verb", formTag: "form-ii" },
      },
    ]);
  });

  it("rejects a duplicate template and an empty meaning", () => {
    const problems = problemsFor([
      { template: "فَاعِل", nounTemplate: "فاعل", meaning: "x" },
      { template: "فَاعِل", nounTemplate: "فاعل", meaning: " " },
    ]);
    expect(problems.join("\n")).toMatch(/duplicate template/);
    expect(problems.join("\n")).toMatch(/meaning .* is empty/);
  });

  it("needs exactly one of nounTemplate or verbForm", () => {
    expect(problemsFor([{ template: "a", meaning: "x" }])[0]).toMatch(
      /exactly one/,
    );
    expect(
      problemsFor([
        {
          template: "a",
          meaning: "x",
          nounTemplate: "فاعل",
          verbForm: "form-i",
        },
      ])[0],
    ).toMatch(/exactly one/);
  });

  it("rejects a noun template the matcher does not have, and a bad verb form", () => {
    expect(
      problemsFor([{ template: "a", meaning: "x", nounTemplate: "nope" }])[0],
    ).toMatch(/not in the matcher/);
    expect(
      problemsFor([{ template: "a", meaning: "x", verbForm: "form-xi" }])[0],
    ).toMatch(/invalid/);
  });

  it("rejects a template that is not the vocalised form of its noun template", () => {
    expect(
      problemsFor([
        { template: "فَاعِل", nounTemplate: "مفعول", meaning: "x" },
      ])[0],
    ).toMatch(/not the vocalised form/);
  });

  it("rejects a file that is not a list", () => {
    expect(problemsFor({})[0]).toMatch(/list of entries/);
  });
});

describe("the curated file", () => {
  it("loads and passes validation, and every noun entry matches a template", async () => {
    const patterns = await loadCuratedPatterns(CURATED_PATH);
    expect(patterns.length).toBeGreaterThanOrEqual(15);
    expect(patterns.length).toBeLessThanOrEqual(20);
  });
});
