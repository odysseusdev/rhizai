import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const appDirectory: string = new URL(".", import.meta.url).pathname;
const tokenFile: string = join(appDirectory, "styles", "tokens.css");
// the colour maths for the contrast test talks about oklch on purpose
const contrastHelper: string = join(appDirectory, "styles", "contrast.ts");

/**
 * lists source files under a folder.
 * @param directory the folder to walk
 * @returns absolute paths of ts, tsx and css files
 */
function listSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path: string = join(directory, entry.name);
    if (entry.isDirectory()) {
      return listSourceFiles(path);
    }
    return /\.(tsx?|css)$/.test(entry.name) ? [path] : [];
  });
}

const sourceFiles: string[] = listSourceFiles(appDirectory).filter(
  (path) =>
    path !== tokenFile &&
    path !== contrastHelper &&
    !/\.test\.tsx?$/.test(path),
);

/** raw colour values and tailwind palette classes, none of which belong outside the token file */
const rawColourPatterns: [label: string, pattern: RegExp][] = [
  ["hex colour", /#[0-9a-fA-F]{3,8}\b/],
  ["oklch, rgb, hsl or lab value", /\b(oklch|oklab|rgba?|hsla?|lab|lch)\(/],
  [
    "tailwind palette class",
    /\b(?:bg|text|border|ring|fill|stroke|from|to|via|divide|outline|shadow|accent|caret|decoration)-(?:black|white|slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d{2,3})?\b/,
  ],
];

describe("components use semantic tokens only", () => {
  test("there are source files to check", () => {
    expect(sourceFiles.length).toBeGreaterThan(0);
  });

  test.each(rawColourPatterns)("no %s outside tokens.css", (label, pattern) => {
    const offenders: string[] = sourceFiles.filter((path) =>
      pattern.test(readFileSync(path, "utf8")),
    );
    expect(offenders, `${label} found`).toEqual([]);
  });
});
