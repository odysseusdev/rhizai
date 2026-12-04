import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { normalise } from "../../src/lib/arabic/normalise";
import type { FormsIndex, Lemma } from "../../src/lib/schema";
import { buildFormsIndex } from "../extract/forms";
import { type ExtractedLemma, extractLemmasFromDump } from "../extract/lemmas";
import {
  detailFlagsOf,
  renderDetailFiles,
  renderLemmaAndFormFiles,
  toLemma,
  writeFiles,
} from "./write-data";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "..",
  "fixtures",
  "dump.jsonl",
);

describe("lemma and forms files", () => {
  let outDir: string;

  beforeAll(async () => {
    outDir = await mkdtemp(join(tmpdir(), "rhizai-emit-"));
    const lemmas: ExtractedLemma[] = await extractLemmasFromDump(FIXTURE_PATH);
    await writeFiles(
      outDir,
      renderLemmaAndFormFiles(lemmas, buildFormsIndex(lemmas)),
    );
  });

  afterAll(async () => {
    await rm(outDir, { recursive: true, force: true });
  });

  it("round trips: كاتبون finds كَاتِب with its label", async () => {
    const lemmas = JSON.parse(
      await readFile(join(outDir, "lemmas.json"), "utf8"),
    ) as Lemma[];
    const forms = JSON.parse(
      await readFile(join(outDir, "forms.json"), "utf8"),
    ) as FormsIndex;
    const labels = JSON.parse(
      await readFile(join(outDir, "labels.json"), "utf8"),
    ) as string[];

    const candidates = forms[normalise("كاتبون")] ?? [];
    const found = candidates.map(([lemmaId, labelId]) => ({
      headword: lemmas[lemmaId]?.headword,
      label: labelId === undefined ? undefined : labels[labelId],
    }));
    expect(found).toHaveLength(1);
    expect(found[0]?.headword).toBe("كَاتِب");
    expect(found[0]?.label).toContain("plural");
  });

  it("ships only the lemma fields, not pipeline internals", async () => {
    const lemmas = JSON.parse(
      await readFile(join(outDir, "lemmas.json"), "utf8"),
    ) as Record<string, unknown>[];
    for (const lemma of lemmas) {
      expect(Object.keys(lemma)).not.toContain("entry");
      expect(Object.keys(lemma)).not.toContain("sourceWord");
      expect(Object.keys(lemma)).not.toContain("rootLetters");
    }
    expect(lemmas[0]).toHaveProperty("headword");
  });

  it("writes one entry per line", async () => {
    const text: string = await readFile(join(outDir, "lemmas.json"), "utf8");
    const lemmas = JSON.parse(text) as unknown[];
    expect(text.split("\n")).toHaveLength(lemmas.length + 3);
  });

  it("records the wiktionary page title on each lemma", async () => {
    const lemmas = JSON.parse(
      await readFile(join(outDir, "lemmas.json"), "utf8"),
    ) as Lemma[];
    const writer: Lemma | undefined = lemmas.find(
      (lemma) => lemma.headword === "كَاتِب",
    );
    // the page title is the unvocalised word, the headword has harakat
    expect(writer?.pageTitle).toBe("كاتب");
    expect(lemmas.every((lemma) => typeof lemma.pageTitle === "string")).toBe(
      true,
    );
  });
});

describe("detail flags and files", () => {
  const NONE = { moreMeanings: [], forms: [] };

  it("sets a bit for each kind of detail", () => {
    expect(detailFlagsOf(NONE)).toBe(0);
    expect(detailFlagsOf({ ...NONE, moreMeanings: ["x"] })).toBe(1);
    expect(detailFlagsOf({ ...NONE, etymology: "e" })).toBe(2);
    expect(detailFlagsOf({ ...NONE, forms: [["كُتُب", "plural"]] })).toBe(4);
    expect(
      detailFlagsOf({
        moreMeanings: ["x"],
        etymology: "e",
        forms: [["كُتُب", "plural"]],
      }),
    ).toBe(7);
  });

  it("leaves the flag off a lemma with no details", async () => {
    const lemmas = await extractLemmasFromDump(FIXTURE_PATH);
    const lemma = lemmas[0] as ExtractedLemma;
    expect(toLemma(lemma, NONE)).not.toHaveProperty("detailFlags");
    expect(toLemma(lemma, { ...NONE, etymology: "e" }).detailFlags).toBe(2);
  });

  it("writes only the words that have something, keyed by lemma id in numeric order", () => {
    const files = renderDetailFiles([
      NONE,
      { ...NONE, etymology: "from x" },
      NONE,
      { moreMeanings: ["a"], etymology: "from y", forms: [["كُتُب", "plural"]] },
    ]);
    expect(JSON.parse(files["etymology.json"] ?? "{}")).toEqual({
      "1": "from x",
      "3": "from y",
    });
    expect(
      Object.keys(JSON.parse(files["more-meanings.json"] ?? "{}")),
    ).toEqual(["3"]);
    expect(JSON.parse(files["word-forms.json"] ?? "{}")).toEqual({
      "3": [["كُتُب", "plural"]],
    });
    // one key per line, so a refresh reads as a diff
    expect((files["etymology.json"] ?? "").split("\n")).toHaveLength(5);
  });

  it("writes an empty object when no word has the detail", () => {
    expect(renderDetailFiles([NONE])["etymology.json"]).toBe("{}\n");
  });
});
