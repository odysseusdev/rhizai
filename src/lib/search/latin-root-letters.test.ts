import { describe, expect, it } from "vitest";
import { latinRootLetters } from "./latin-root-letters";

describe("latinRootLetters", () => {
  it("writes a plain root", () => {
    expect(latinRootLetters("ك ت ب")).toBe("k-t-b");
  });

  it("handles hamza and ayn", () => {
    expect(latinRootLetters("ء ك ل")).toBe("ʾ-k-l");
    expect(latinRootLetters("ع ل م")).toBe("ʿ-l-m");
  });

  it("handles two-letter sounds", () => {
    expect(latinRootLetters("ش ك ر")).toBe("sh-k-r");
    expect(latinRootLetters("خ ر ج")).toBe("kh-r-j");
  });

  it("keeps a letter it does not know", () => {
    expect(latinRootLetters("ك x ب")).toBe("k-x-b");
  });
});
