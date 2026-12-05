import { describe, expect, it } from "vitest";
import { toSimpleTransliteration } from "./to-simple-transliteration";

describe("toSimpleTransliteration", () => {
  it.each([
    ["ā", "aa"],
    ["ī", "ii"],
    ["ū", "uu"],
    ["ō", "oo"],
    ["ē", "ee"],
    ["ʔ", "2"],
    ["ʾ", "2"],
    ["ʕ", "3"],
    ["ʿ", "3"],
    ["’", "2"],
    ["‘", "3"],
    ["á", "a"],
    ["ḥ", "H"],
    ["ṣ", "S"],
    ["ḍ", "D"],
    ["ṭ", "T"],
    ["ẓ", "DH"],
    ["ṯ", "th"],
    ["ḏ", "dh"],
    ["š", "sh"],
    ["ḵ", "kh"],
    ["ḡ", "gh"],
    ["ž", "zh"],
  ])("maps %s to %s", (scholarly, simple) => {
    expect(toSimpleTransliteration(scholarly)).toBe(simple);
  });

  it("converts whole words", () => {
    expect(toSimpleTransliteration("kātib")).toBe("kaatib");
    expect(toSimpleTransliteration("kitāb")).toBe("kitaab");
    expect(toSimpleTransliteration("ʔana")).toBe("2ana");
    expect(toSimpleTransliteration("ṭabīb")).toBe("Tabiib");
    expect(toSimpleTransliteration("ḥabībī")).toBe("Habiibii");
    expect(toSimpleTransliteration("šams")).toBe("shams");
  });

  it("keeps a capital in the source as a capital", () => {
    expect(toSimpleTransliteration("Ḏ")).toBe("Dh");
    expect(toSimpleTransliteration("Ḥ")).toBe("H");
    expect(toSimpleTransliteration("Ḡ")).toBe("Gh");
    expect(toSimpleTransliteration("Ā")).toBe("Aa");
    expect(toSimpleTransliteration("Ẓ")).toBe("DH");
  });

  it("leaves plain ascii and unknown characters alone", () => {
    expect(toSimpleTransliteration("maktab it's ok-1")).toBe(
      "maktab it's ok-1",
    );
    expect(toSimpleTransliteration("日本")).toBe("日本");
    expect(toSimpleTransliteration("")).toBe("");
  });

  it("reads text typed with separate combining marks the same way", () => {
    expect(toSimpleTransliteration("kātib")).toBe("kaatib");
  });
});
