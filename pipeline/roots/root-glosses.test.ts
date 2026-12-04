import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  loadRootGlosses,
  RootGlossError,
  validateRootGlosses,
} from "./root-glosses";

describe("validateRootGlosses", () => {
  it("accepts a valid list", () => {
    const glosses: Map<string, string> = validateRootGlosses([
      { root: "ك ت ب", gloss: "writing" },
      { root: "ع ل م", gloss: "knowing" },
    ]);
    expect(glosses.get("ك ت ب")).toBe("writing");
  });

  it("accepts a four letter root", () => {
    expect(
      validateRootGlosses([{ root: "ت ر ج م", gloss: "translating" }]).size,
    ).toBe(1);
  });

  it("rejects a duplicate root", () => {
    expect(() =>
      validateRootGlosses([
        { root: "ك ت ب", gloss: "writing" },
        { root: "ك ت ب", gloss: "books" },
      ]),
    ).toThrow("duplicate root");
  });

  it("rejects a root not written as spaced arabic letters", () => {
    expect(() =>
      validateRootGlosses([{ root: "كتب", gloss: "writing" }]),
    ).toThrow(RootGlossError);
    expect(() =>
      validateRootGlosses([{ root: "k t b", gloss: "writing" }]),
    ).toThrow("3 or 4 arabic letters");
  });

  it("rejects an empty gloss and a bad entry", () => {
    expect(() => validateRootGlosses([{ root: "ك ت ب", gloss: "  " }])).toThrow(
      "empty",
    );
    expect(() => validateRootGlosses([{ root: "ك ت ب" }])).toThrow(
      "string root and a string gloss",
    );
    expect(() => validateRootGlosses({})).toThrow("list");
  });

  it("lists every problem, not just the first", () => {
    try {
      validateRootGlosses([
        { root: "x", gloss: "a" },
        { root: "ك ت ب", gloss: "" },
      ]);
      expect.unreachable("should have thrown");
    } catch (error) {
      expect((error as RootGlossError).problems).toHaveLength(2);
    }
  });
});

describe("the curated file", () => {
  it("loads and passes validation", async () => {
    const glosses: Map<string, string> = await loadRootGlosses(
      join(
        import.meta.dirname,
        "..",
        "..",
        "data",
        "curated",
        "root-glosses.json",
      ),
    );
    expect(glosses.get("ك ت ب")).toBe("writing");
    expect(glosses.size).toBeGreaterThan(20);
  });
});
