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
});
