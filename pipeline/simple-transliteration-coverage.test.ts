import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { latinRootLetters } from "../src/lib/search/latin-root-letters";
import { toSimpleTransliteration } from "../src/lib/transliteration/to-simple-transliteration";

type LemmaRow = { transliteration?: string };
type RootRow = { letters: string };

/**
 * reads a committed dictionary file.
 * @param name the file name inside data/generated
 * @returns the parsed rows
 */
function readRows<Row>(name: string): Row[] {
  return JSON.parse(
    readFileSync(new URL(`../data/generated/${name}`, import.meta.url), "utf8"),
  ) as Row[]; // the file is written by the pipeline in this shape
}

/**
 * finds every character that is not plain ascii.
 * @param texts the converted texts
 * @returns the distinct characters left, sorted
 */
function leftovers(texts: string[]): string[] {
  const found = new Set<string>();
  for (const text of texts) {
    for (const character of text) {
      if (character.charCodeAt(0) > 127) {
        found.add(character);
      }
    }
  }
  return [...found].sort();
}

describe("simple transliteration on the real dictionary", () => {
  it("leaves no non-ascii character in any word's transliteration", () => {
    const converted: string[] = readRows<LemmaRow>("lemmas.json").flatMap(
      (lemma) =>
        lemma.transliteration === undefined
          ? []
          : [toSimpleTransliteration(lemma.transliteration)],
    );
    expect(converted.length).toBeGreaterThan(1000);
    expect(leftovers(converted)).toEqual([]);
  });

  it("leaves no non-ascii character in any root's latin letters", () => {
    const converted: string[] = readRows<RootRow>("roots.json").map((root) =>
      toSimpleTransliteration(latinRootLetters(root.letters)),
    );
    expect(converted.length).toBeGreaterThan(100);
    expect(leftovers(converted)).toEqual([]);
  });

  it("would notice a letter the table does not know", () => {
    expect(leftovers([toSimpleTransliteration("kaxþb")])).toEqual(["þ"]);
  });
});
