import { describe, expect, it } from "vitest";
import {
  assertWithinBudget,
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
});
