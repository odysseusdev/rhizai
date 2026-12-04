import { describe, expect, it } from "vitest";
import { findPrefixRange, isSortedStrictly } from "./sorted-prefix";

const KEYS: string[] = ["a", "ab", "abc", "abd", "b", "ba", "c"];

describe("findPrefixRange", () => {
  it("finds every key with the prefix, and the prefix itself", () => {
    const { start, end } = findPrefixRange(KEYS, "ab");
    expect(KEYS.slice(start, end)).toEqual(["ab", "abc", "abd"]);
  });

  it("gives an empty range when nothing starts with the prefix", () => {
    const { start, end } = findPrefixRange(KEYS, "x");
    expect(end - start).toBe(0);
  });

  it("matches everything for an empty prefix", () => {
    const { start, end } = findPrefixRange(KEYS, "");
    expect(end - start).toBe(KEYS.length);
  });

  it("works on arabic keys", () => {
    const arabic: string[] = ["كاتب", "كاتبون", "كتاب", "كتب", "مكتب"];
    const { start, end } = findPrefixRange(arabic, "كتب");
    expect(arabic.slice(start, end)).toEqual(["كتب"]);
  });
});

describe("isSortedStrictly", () => {
  it("accepts sorted unique keys and rejects the rest", () => {
    expect(isSortedStrictly(KEYS)).toBe(true);
    expect(isSortedStrictly(["b", "a"])).toBe(false);
    expect(isSortedStrictly(["a", "a"])).toBe(false);
  });
});
