import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const rootDirectory: string = new URL("../../", import.meta.url).pathname;
const assetsDirectory: string = join(rootDirectory, "assets");
const indexHtml: string = readFileSync(
  join(rootDirectory, "index.html"),
  "utf8",
);

type ManifestIcon = {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
};
type Manifest = { icons: ManifestIcon[]; theme_color: string };

/**
 * reads every `href` on a link tag in the page head.
 * @returns the hrefs, such as `/favicon.svg`
 */
function linkHrefs(): string[] {
  return [...indexHtml.matchAll(/<link [^>]*href="([^"]+)"/g)].flatMap(
    (match) => (match[1] === undefined ? [] : [match[1]]),
  );
}

/**
 * reads a png's width and height from its header.
 * @param path the png file
 * @returns the size as `widthxheight`
 */
function pngSize(path: string): string {
  const header: Buffer = readFileSync(path);
  return `${header.readUInt32BE(16)}x${header.readUInt32BE(20)}`;
}

const manifest: Manifest = JSON.parse(
  readFileSync(join(assetsDirectory, "manifest.webmanifest"), "utf8"),
) as Manifest; // the file is ours and the tests below check its shape

describe("head icons and manifest", () => {
  test("every link in the head points at a real file", () => {
    const hrefs: string[] = linkHrefs();
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "/favicon.ico",
        "/favicon.svg",
        "/apple-touch-icon.png",
        "/manifest.webmanifest",
      ]),
    );
    for (const href of hrefs) {
      expect(existsSync(join(assetsDirectory, href)), href).toBe(true);
    }
  });

  test("every manifest icon exists and is the size it says", () => {
    expect(manifest.icons.length).toBeGreaterThan(0);
    for (const icon of manifest.icons) {
      const path: string = join(assetsDirectory, icon.src);
      expect(existsSync(path), icon.src).toBe(true);
      expect(pngSize(path), icon.src).toBe(icon.sizes);
    }
  });

  test("the manifest has a maskable icon", () => {
    expect(manifest.icons.some((icon) => icon.purpose === "maskable")).toBe(
      true,
    );
  });

  test("the light theme colour in the head matches the manifest", () => {
    expect(indexHtml).toContain(
      `content="${manifest.theme_color}" media="(prefers-color-scheme: light)"`,
    );
  });
});
