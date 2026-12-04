import { describe, expect, test } from "vitest";
import {
  contrastRatio,
  parseOklch,
  parseTokenBlocks,
  resolveToken,
} from "./contrast";

describe("parseOklch", () => {
  test("reads percent lightness", () => {
    expect(parseOklch("oklch(98.5% 0.003 106)")).toEqual({
      lightness: 0.985,
      chroma: 0.003,
      hue: 106,
    });
  });

  test("ignores an alpha part", () => {
    expect(parseOklch("oklch(0% 0 0 / 0.5)")?.lightness).toBe(0);
  });

  test("returns null for anything else", () => {
    expect(parseOklch("#fff")).toBeNull();
  });
});

describe("contrastRatio", () => {
  const white = { lightness: 1, chroma: 0, hue: 0 };
  const black = { lightness: 0, chroma: 0, hue: 0 };

  test("black on white is 21", () => {
    expect(contrastRatio(black, white)).toBeCloseTo(21, 0);
  });

  test("is the same either way round", () => {
    expect(contrastRatio(white, black)).toBe(contrastRatio(black, white));
  });

  test("a colour against itself is 1", () => {
    expect(contrastRatio(white, white)).toBeCloseTo(1, 5);
  });
});

describe("token parsing", () => {
  const css = `
    /* comment */
    :root { --a: oklch(50% 0 0); --b: var(--a); }
    .dark { --b: var(--c); --c: oklch(10% 0 0); }
  `;
  const blocks = parseTokenBlocks(css);

  test("reads both blocks", () => {
    expect(blocks[":root"]).toEqual({ a: "oklch(50% 0 0)", b: "var(--a)" });
    expect(blocks[".dark"]?.c).toBe("oklch(10% 0 0)");
  });

  test("resolves through the theme block first, then root", () => {
    expect(
      resolveToken("b", blocks[".dark"] ?? {}, blocks[":root"] ?? {}),
    ).toBe("oklch(10% 0 0)");
    expect(resolveToken("b", {}, blocks[":root"] ?? {})).toBe("oklch(50% 0 0)");
  });

  test("throws for a missing token", () => {
    expect(() => resolveToken("nope", {}, {})).toThrow("--nope");
  });
});
