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
  expect(imports.length).toBe(6);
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

test("the arabic face and size choices are wired in the styles", () => {
  // amiri swaps both the arabic role and the search field's face
  expect(indexCss).toMatch(
    /html\[data-arabic-font="amiri"\]\s*\{[^}]*--font-arabic:\s*"Amiri",[^;]+serif;[^}]*--font-field:[^;]*"Amiri Field"[^;]*;/,
  );
  // one scale per size choice, never below 1, so the size floors hold
  const scales: Record<string, number> = {
    standard: Number(
      /html\s*\{\s*--arabic-scale:\s*([\d.]+);/.exec(indexCss)?.[1],
    ),
    large: Number(
      /data-arabic-size="large"\]\s*\{\s*--arabic-scale:\s*([\d.]+);/.exec(
        indexCss,
      )?.[1],
    ),
    larger: Number(
      /data-arabic-size="larger"\]\s*\{\s*--arabic-scale:\s*([\d.]+);/.exec(
        indexCss,
      )?.[1],
    ),
  };
  expect(scales).toEqual({ standard: 1, large: 1.15, larger: 1.3 });
  // each arabic size multiplies tailwind's own size by the scale
  for (const [name, size] of [
    ["hero", "6xl"],
    ["row", "3xl"],
    ["ui", "2xl"],
    ["inline", "xl"],
  ]) {
    expect(indexCss).toContain(
      `@utility arabic-${name} {\n  font-size: calc(var(--text-${size}) * var(--arabic-scale));`,
    );
  }
});

test("amiri is declared by the app in both weights, and only marked text gets its taller line", () => {
  for (const weight of ["400", "700"]) {
    expect(indexCss).toMatch(
      new RegExp(
        `font-family: "Amiri";[^}]*font-weight: ${weight};[^}]*size-adjust: 90%;[^}]*amiri-arabic-${weight}-normal\\.woff2`,
      ),
    );
  }
  expect(indexCss).toMatch(
    /font-family: "Amiri Field";[^}]*size-adjust: 100%;/,
  );
  expect(indexCss).toMatch(
    /html\[data-arabic-font="amiri"\] \.arabic-marked\s*\{\s*--arabic-leading:\s*1\.8;/,
  );
  expect(fontsCss).not.toMatch(/https?:/);
});
