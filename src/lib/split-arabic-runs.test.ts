import { describe, expect, test } from "vitest";
import { splitArabicRuns } from "./split-arabic-runs";

describe("splitArabicRuns", () => {
  test("separates arabic from the text around it", () => {
    expect(splitArabicRuns("From the verb كَتَبَ (kataba).")).toEqual([
      { text: "From the verb ", isArabic: false },
      { text: "كَتَبَ", isArabic: true },
      { text: " (kataba).", isArabic: false },
    ]);
  });

  test("keeps an arabic phrase together", () => {
    expect(splitArabicRuns("from كِتَاب مَفْتُوح here")).toEqual([
      { text: "from ", isArabic: false },
      { text: "كِتَاب مَفْتُوح", isArabic: true },
      { text: " here", isArabic: false },
    ]);
  });

  test("gives back the same text when joined, whatever is in it", () => {
    const text = "<b>x</b> كَتَبَ & ك ت ب\nline two";
    expect(
      splitArabicRuns(text)
        .map((run) => run.text)
        .join(""),
    ).toBe(text);
  });

  test("is one plain run with no arabic, and none for empty text", () => {
    expect(splitArabicRuns("plain")).toEqual([
      { text: "plain", isArabic: false },
    ]);
    expect(splitArabicRuns("")).toEqual([]);
  });
});
