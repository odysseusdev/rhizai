import { describe, expect, it } from "vitest";
import { parseResultFilter, RESULT_FILTERS } from "./result-filter";

describe("parseResultFilter", () => {
  it("reads each filter", () => {
    for (const filter of RESULT_FILTERS) {
      expect(parseResultFilter(filter)).toBe(filter);
    }
  });

  it("reads a missing filter as all", () => {
    expect(parseResultFilter(null)).toBe("all");
  });

  it("reads an unknown or differently cased filter as all", () => {
    expect(parseResultFilter("dialects")).toBe("all");
    expect(parseResultFilter("Words")).toBe("all");
    expect(parseResultFilter("")).toBe("all");
  });
});
