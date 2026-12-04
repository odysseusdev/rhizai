import { describe, expect, test } from "vitest";
import {
  addRecentSearch,
  MAX_RECENT_SEARCH_LENGTH,
  MAX_RECENT_SEARCHES,
  parseRecentSearches,
  serialiseRecentSearches,
} from "./recent-searches";

describe("addRecentSearch", () => {
  test("puts the newest search first, as typed but trimmed", () => {
    expect(addRecentSearch(["writer"], "  كتب ")).toEqual(["كتب", "writer"]);
  });

  test("adds nothing for empty or blank text", () => {
    const list = ["writer"];
    expect(addRecentSearch(list, "")).toBe(list);
    expect(addRecentSearch(list, "   ")).toBe(list);
  });

  test("ignores text that is too long to be a lookup", () => {
    const list = ["writer"];
    expect(
      addRecentSearch(list, "a".repeat(MAX_RECENT_SEARCH_LENGTH + 1)),
    ).toBe(list);
    expect(
      addRecentSearch(list, "a".repeat(MAX_RECENT_SEARCH_LENGTH)),
    ).toHaveLength(2);
  });

  test("moves a repeat to the front instead of repeating it", () => {
    expect(addRecentSearch(["b", "a"], "a")).toEqual(["a", "b"]);
  });

  test("treats case, spaces, harakat and alif forms as the same search", () => {
    expect(addRecentSearch(["Writer", "x"], " writer ")).toEqual([
      "writer",
      "x",
    ]);
    expect(addRecentSearch(["كتب", "x"], "كَتَبَ")).toEqual(["كَتَبَ", "x"]);
    expect(addRecentSearch(["أب", "x"], "اب")).toEqual(["اب", "x"]);
    expect(addRecentSearch(["مدرسة", "x"], "مدرسه")).toEqual(["مدرسه", "x"]);
  });

  test("keeps only the newest eight", () => {
    let list: readonly string[] = [];
    for (let number = 1; number <= 9; number++) {
      list = addRecentSearch(list, `word ${number}`);
    }
    expect(list).toHaveLength(MAX_RECENT_SEARCHES);
    expect(list[0]).toBe("word 9");
    expect(list).not.toContain("word 1");
  });

  test("does not change the list it was given", () => {
    const list = Object.freeze(["a"]);
    expect(addRecentSearch(list, "b")).toEqual(["b", "a"]);
    expect(list).toEqual(["a"]);
  });
});

describe("parseRecentSearches", () => {
  test("reads what was stored, newest first", () => {
    const stored: string = serialiseRecentSearches(["b", "a"]);
    expect(parseRecentSearches(stored)).toEqual(["b", "a"]);
  });

  test("nothing stored is no list", () => {
    expect(parseRecentSearches(null)).toEqual([]);
  });

  test("text that is not json, or not a list of text, is no list", () => {
    expect(parseRecentSearches("{oops")).toEqual([]);
    expect(parseRecentSearches('{"a":1}')).toEqual([]);
    expect(parseRecentSearches('"writer"')).toEqual([]);
    expect(parseRecentSearches("[1,2]")).toEqual([]);
    expect(parseRecentSearches('["a",null]')).toEqual([]);
  });

  test("tidies blanks and repeats, keeping the newest of each", () => {
    expect(parseRecentSearches('["", "a", "  ", "b", "A"]')).toEqual([
      "a",
      "b",
    ]);
  });

  test("trims an oversized list to the newest eight", () => {
    const stored: string = JSON.stringify(
      Array.from({ length: 50 }, (_, number) => `word ${number}`),
    );
    const list = parseRecentSearches(stored);
    expect(list).toHaveLength(MAX_RECENT_SEARCHES);
    expect(list[0]).toBe("word 0");
  });

  test("keeps markup as plain text, never interpreting it", () => {
    expect(parseRecentSearches('["<img src=x onerror=alert(1)>"]')).toEqual([
      "<img src=x onerror=alert(1)>",
    ]);
  });
});
