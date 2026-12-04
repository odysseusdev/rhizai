import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { Lemma, Root } from "../src/lib/schema";
import { GENERATED_DIR } from "./paths";

/** one inferred root picked for a person to check against wiktionary */
export type SpotCheckItem = {
  lemmaId: number;
  headword: string;
  transliteration: string | undefined;
  gloss: string | undefined;
  rootLetters: string;
  method: string;
  /** the wiktionary page to look the word up on */
  url: string;
};

/**
 * a small seeded random number generator (mulberry32), so the same seed always gives the same sample.
 * @param seed any integer
 * @returns a function giving numbers from 0 up to but not including 1
 */
export function seededRandom(seed: number): () => number {
  let state: number = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed: number = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * picks the same number of inferred roots from each inference method, at random but repeatably.
 * explicit roots are left out, since those are wiktionary's own.
 * @param lemmas the shipped lemmas, a lemma's id is its position
 * @param roots the shipped roots, a lemma's `rootId` is a position in this list
 * @param perMethod how many to take from each method
 * @param seed the random seed
 * @returns the picked items, grouped by method in the order methods first appear
 */
export function pickSpotCheckSample(
  lemmas: readonly Lemma[],
  roots: readonly Root[],
  perMethod: number,
  seed: number,
): SpotCheckItem[] {
  const byMethod: Map<string, number[]> = new Map();
  lemmas.forEach((lemma, lemmaId) => {
    if (lemma.rootSource === undefined || lemma.rootSource === "explicit") {
      return;
    }
    byMethod.set(lemma.rootSource, [
      ...(byMethod.get(lemma.rootSource) ?? []),
      lemmaId,
    ]);
  });

  const random: () => number = seededRandom(seed);
  const items: SpotCheckItem[] = [];
  for (const [method, ids] of [...byMethod.entries()].sort(([left], [right]) =>
    left < right ? -1 : 1,
  )) {
    const pool: number[] = [...ids];
    // partial fisher-yates shuffle: only the first `perMethod` places are needed
    for (let at = 0; at < Math.min(perMethod, pool.length); at += 1) {
      const swapWith: number = at + Math.floor(random() * (pool.length - at));
      const picked: number | undefined = pool[swapWith];
      const displaced: number | undefined = pool[at];
      if (picked === undefined || displaced === undefined) {
        continue;
      }
      pool[at] = picked;
      pool[swapWith] = displaced;
    }
    for (const lemmaId of pool.slice(0, perMethod)) {
      const lemma: Lemma | undefined = lemmas[lemmaId];
      const root: Root | undefined =
        lemma?.rootId === undefined ? undefined : roots[lemma.rootId];
      if (lemma === undefined || root === undefined) {
        continue;
      }
      items.push({
        lemmaId,
        headword: lemma.headword,
        transliteration: lemma.transliteration,
        gloss: lemma.glosses[0],
        rootLetters: root.letters,
        method,
        url: `https://en.wiktionary.org/wiki/${encodeURIComponent(lemma.pageTitle ?? lemma.headword)}`,
      });
    }
  }
  return items;
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      data: { type: "string", default: GENERATED_DIR },
      "per-method": { type: "string", default: "10" },
      seed: { type: "string", default: "1" },
    },
  });
  const perMethod = Number(values["per-method"]);
  const seed = Number(values.seed);
  if (
    !Number.isInteger(perMethod) ||
    perMethod < 1 ||
    !Number.isInteger(seed)
  ) {
    console.error(
      "--per-method must be a whole number of 1 or more, and --seed a whole number",
    );
    process.exit(1);
  }
  // as: these are the files this repo's own build wrote, in the shapes from src/lib/schema.ts
  const lemmas = JSON.parse(
    await readFile(join(values.data, "lemmas.json"), "utf8"),
  ) as Lemma[];
  // as: same as above
  const roots = JSON.parse(
    await readFile(join(values.data, "roots.json"), "utf8"),
  ) as Root[];
  const items: SpotCheckItem[] = pickSpotCheckSample(
    lemmas,
    roots,
    perMethod,
    seed,
  );
  console.log(
    items
      .map(
        (item, at) =>
          `${at + 1}. ${item.headword} ${item.transliteration ?? ""} | ${item.gloss ?? ""} | root ${item.rootLetters} | ${item.method} | ${item.url}`,
      )
      .join("\n"),
  );
}
