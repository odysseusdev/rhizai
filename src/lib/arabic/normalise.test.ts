import { describe, expect, it } from "vitest";
import { normalise } from "./normalise";

describe("normalise", () => {
  it("ignores harakat", () => {
    expect(normalise("كَاتِب")).toBe(normalise("كاتب"));
    expect(normalise("كَاتِب")).toBe("كاتب");
  });

  it("ignores tatweel", () => {
    expect(normalise("كـــتاب")).toBe("كتاب");
  });

  it("folds alif and hamza variants", () => {
    const keys: string[] = ["أكل", "إكل", "اكل", "آكل"].map(normalise);
    expect(new Set(keys).size).toBe(1);
  });

  it("folds ة to ه", () => {
    expect(normalise("مدرسة")).toBe(normalise("مدرسه"));
  });

  it("folds ى to ي", () => {
    expect(normalise("على")).toBe(normalise("علي"));
  });

  it("gives the same output for the same input", () => {
    const input: string = "كَاتِبُونَ";
    expect(normalise(input)).toBe(normalise(input));
  });

  it("leaves plain latin text alone", () => {
    expect(normalise("abc")).toBe("abc");
  });
});
