import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const fontsCss: string = readFileSync(
  new URL("./fonts.css", import.meta.url),
  "utf8",
);
const indexCss: string = readFileSync(
  new URL("./index.css", import.meta.url),
  "utf8",
);

test("fonts come from bundled packages, never a third-party url", () => {
  const imports: string[] = [...fontsCss.matchAll(/@import\s+"([^"]+)"/g)].map(
    (match) => match[1] ?? "",
  );
  expect(imports.length).toBe(8);
  for (const path of imports) {
    expect(path).toMatch(/^@fontsource\//);
  }
  expect(fontsCss).not.toMatch(/https?:/);
});

test("each font role has a family with a fallback", () => {
  expect(indexCss).toMatch(/--font-display:\s*"Aref Ruqaa",[^;]+serif;/);
  expect(indexCss).toMatch(/--font-sans:\s*"Inter",[^;]+sans-serif;/);
  expect(indexCss).toMatch(/--font-arabic:\s*"Noto Naskh Arabic",[^;]+serif;/);
});
