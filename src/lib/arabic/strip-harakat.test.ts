import { describe, expect, it } from "vitest";
import { stripHarakat } from "./strip-harakat";

describe("stripHarakat", () => {
  it("removes harakat", () => {
    expect(stripHarakat("كَاتِبُونَ")).toBe("كاتبون");
  });

  it("removes tanwin, shadda and sukun", () => {
    expect(stripHarakat("كِتَابًا")).toBe("كتابا");
    expect(stripHarakat("مُدَرِّس")).toBe("مدرس");
    expect(stripHarakat("مَدْرَسَة")).toBe("مدرسة");
  });

  it("removes the superscript alef", () => {
    expect(stripHarakat("هٰذَا")).toBe("هذا");
  });

  it("removes tatweel", () => {
    expect(stripHarakat("كـــتاب")).toBe("كتاب");
  });

  it("keeps letters and hamza forms", () => {
    expect(stripHarakat("أَإِآءؤئةى")).toBe("أإآءؤئةى");
  });

  it("leaves unvowelled input unchanged", () => {
    expect(stripHarakat("كتاب")).toBe("كتاب");
  });

  it("leaves latin text and spaces alone", () => {
    expect(stripHarakat("a b")).toBe("a b");
  });

  it("gives the same output for the same input", () => {
    const input: string = "كَاتِبُونَ";
    expect(stripHarakat(input)).toBe(stripHarakat(input));
  });
});
