import { describe, expect, it } from "vitest";
import {
  assertWithinBudget,
  DETAIL_FILE_BUDGET_BYTES,
  DetailFileSizeError,
  measureBrotliSizes,
  SIZE_BUDGET_BYTES,
  SizeBudgetError,
} from "./size-budget";

const FILES: Record<string, string> = {
  "a.json": JSON.stringify(Array.from({ length: 500 }, (_, i) => `word ${i}`)),
  "b.json": "[]\n",
};

describe("size budget", () => {
  it("budgets 3 MB", () => {
    expect(SIZE_BUDGET_BYTES).toBe(3_000_000);
  });

  it("limits each detail file to 600 KB", () => {
    expect(DETAIL_FILE_BUDGET_BYTES).toBe(600_000);
  });

  it("measures each file after brotli, smaller than the text", () => {
    const sizes = measureBrotliSizes(FILES);
    expect(Object.keys(sizes)).toEqual(["a.json", "b.json"]);
    expect(sizes["a.json"]).toBeGreaterThan(0);
    expect(sizes["a.json"]).toBeLessThan((FILES["a.json"] ?? "").length);
  });

  it("succeeds when the dataset is within budget", () => {
    expect(() => assertWithinBudget(FILES)).not.toThrow();
  });

  it("fails and reports the size when over budget", () => {
    const error = (() => {
      try {
        assertWithinBudget(FILES, 10);
      } catch (caught) {
        return caught;
      }
      return null;
    })();
    expect(error).toBeInstanceOf(SizeBudgetError);
    expect((error as Error).message).toMatch(
      /MB compressed, over the 0\.00 MB budget/,
    );
    expect((error as SizeBudgetError).totalBytes).toBeGreaterThan(10);
  });

  it("budgets the search files and the detail files separately", () => {
    const files = { ...FILES, "etymology.json": FILES["a.json"] ?? "" };
    // the detail file is not counted in the search total, so a tiny search budget still reports the search files only
    const error = (() => {
      try {
        assertWithinBudget(files, 10);
      } catch (caught) {
        return caught;
      }
      return null;
    })();
    expect(error).toBeInstanceOf(SizeBudgetError);
    expect(Object.keys((error as SizeBudgetError).perFile)).toEqual([
      "a.json",
      "b.json",
    ]);
  });

  it("fails and names a detail file that is over its limit", () => {
    const files = { ...FILES, "word-forms.json": FILES["a.json"] ?? "" };
    const error = (() => {
      try {
        assertWithinBudget(files, SIZE_BUDGET_BYTES, 10);
      } catch (caught) {
        return caught;
      }
      return null;
    })();
    expect(error).toBeInstanceOf(DetailFileSizeError);
    expect((error as Error).message).toContain("word-forms.json");
    expect((error as Error).message).toContain("over its 0.00 MB limit");
  });

  it("does not hold the search files to the detail limit", () => {
    expect(() =>
      assertWithinBudget(FILES, SIZE_BUDGET_BYTES, 10),
    ).not.toThrow();
  });
});
