import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  contrastRatio,
  type Oklch,
  parseOklch,
  parseTokenBlocks,
  resolveToken,
  type TokenBlock,
} from "./contrast";

const tokensCss: string = readFileSync(
  new URL("./tokens.css", import.meta.url),
  "utf8",
);
const blocks: Record<string, TokenBlock> = parseTokenBlocks(tokensCss);
const baseBlock: TokenBlock = blocks[":root"] ?? {};
const themes: Record<string, TokenBlock> = {
  light: baseBlock,
  dark: blocks[".dark"] ?? {},
};

/** every role that carries text, with the surface it sits on */
const textPairs: [foreground: string, surface: string][] = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["accent-foreground", "accent"],
  ["root-foreground", "root"],
  ["pattern-foreground", "pattern"],
  ["primary", "background"],
  ["primary", "card"],
  ["foreground", "accent"],
  // the root and pattern colours are also used as text on the page, cards and the highlighted row
  ["root-foreground", "background"],
  ["root-foreground", "card"],
  ["root-foreground", "accent"],
  ["pattern-foreground", "background"],
  ["pattern-foreground", "card"],
  ["pattern-foreground", "accent"],
  ["muted-foreground", "accent"],
  ["secondary-foreground", "background"],
];

/**
 * resolves a token in a theme to an oklch colour.
 * @param name token name without dashes
 * @param themeName light or dark
 * @returns the colour
 */
function colourIn(name: string, themeName: string): Oklch {
  const value: string = resolveToken(name, themes[themeName] ?? {}, baseBlock);
  const colour: Oklch | null = parseOklch(value);
  if (colour === null) {
    throw new Error(
      `--${name} in ${themeName} is not an oklch colour: ${value}`,
    );
  }
  return colour;
}

describe.each(["light", "dark"])("%s theme", (themeName) => {
  const semanticRoles: string[] = [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "primary",
    "primary-foreground",
    "secondary",
    "secondary-foreground",
    "muted",
    "muted-foreground",
    "accent",
    "accent-foreground",
    "border",
    "input",
    "ring",
    "root",
    "root-foreground",
    "pattern",
    "pattern-foreground",
    "scrim",
    "elevation-float",
  ];

  test.each(semanticRoles)("--%s resolves", (role) => {
    expect(resolveToken(role, themes[themeName] ?? {}, baseBlock)).not.toBe("");
  });

  test.each(textPairs)(
    "%s on %s meets aa for text (4.5:1)",
    (foreground, surface) => {
      const ratio: number = contrastRatio(
        colourIn(foreground, themeName),
        colourIn(surface, themeName),
      );
      expect(
        ratio,
        `${foreground} on ${surface} is ${ratio.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  test("the focus ring is visible on the page and on cards (3:1)", () => {
    for (const surface of ["background", "card"]) {
      const ratio: number = contrastRatio(
        colourIn("ring", themeName),
        colourIn(surface, themeName),
      );
      expect(
        ratio,
        `ring on ${surface} is ${ratio.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(3);
    }
  });

  test("the marker on the highlighted row stands out from its background (3:1)", () => {
    const ratio: number = contrastRatio(
      colourIn("primary", themeName),
      colourIn("accent", themeName),
    );
    expect(
      ratio,
      `primary on accent is ${ratio.toFixed(2)}`,
    ).toBeGreaterThanOrEqual(3);
  });

  // wcag 1.4.11 asks 3:1 only for the part of a control that is needed to identify it. the search pill and the round buttons
  // are identified by what is inside them (the search icon and the typed text or placeholder, the icon or "Full" label),
  // all of which are muted-foreground or foreground and pass the text pairs above at 4.5:1. so their border is a soft edge
  // like the original design, with the same floor as the card borders, and the floating shadow separates them from the page.
  test.each([
    ["input", "background"],
    ["input", "card"],
  ])(
    "the %s border on %s keeps a visible edge (1.15:1 at least)",
    (border, surface) => {
      const ratio: number = contrastRatio(
        colourIn(border, themeName),
        colourIn(surface, themeName),
      );
      expect(
        ratio,
        `${border} on ${surface} is ${ratio.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(1.15);
    },
  );

  // card and row borders are soft dividers. the rows and cards are identified by their text, so 3:1 is not needed there,
  // but they keep a visible edge.
  test.each([
    ["border", "background"],
    ["border", "card"],
  ])(
    "the %s border on %s keeps a visible edge (1.15:1 at least)",
    (border, surface) => {
      const ratio: number = contrastRatio(
        colourIn(border, themeName),
        colourIn(surface, themeName),
      );
      expect(
        ratio,
        `${border} on ${surface} is ${ratio.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(1.15);
    },
  );
});
