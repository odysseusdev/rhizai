import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type BuildOptions, buildDataset, replaceOutput } from "./build";
import { DumpFileError } from "./stream";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "fixtures",
  "dump.jsonl",
);

const OPTIONS: BuildOptions = {
  dumpPath: FIXTURE_PATH,
  dataVersion: "2026.10.30",
  rootGlossesPath: join(
    import.meta.dirname,
    "..",
    "data",
    "curated",
    "root-glosses.json",
  ),
  patternsPath: join(
    import.meta.dirname,
    "..",
    "data",
    "curated",
    "patterns.json",
  ),
};

describe("buildDataset", () => {
  it("builds every file of the dataset from the fixture", async () => {
    const { files } = await buildDataset(OPTIONS);
    expect(Object.keys(files).sort()).toEqual([
      "etymology.json",
      "forms.json",
      "labels.json",
      "lemmas.json",
      "manifest.json",
      "more-meanings.json",
      "patterns.json",
      "roots.json",
      "word-forms.json",
    ]);
    expect(JSON.parse(files["manifest.json"] ?? "{}")).toMatchObject({
      dataVersion: "2026.10.30",
    });
  });

  it("flags a word's details in lemmas.json and keys the detail files by lemma id", async () => {
    const { files } = await buildDataset(OPTIONS);
    const lemmas = JSON.parse(files["lemmas.json"] ?? "[]") as {
      headword: string;
      detailFlags?: number;
    }[];
    const writerId: number = lemmas.findIndex(
      (lemma) => lemma.headword === "كَاتِب",
    );
    // the writer entry has a fourth gloss that is kept as a more meaning
    expect(lemmas[writerId]?.detailFlags).toBeGreaterThan(0);
    const moreMeanings = JSON.parse(
      files["more-meanings.json"] ?? "{}",
    ) as Record<string, string[]>;
    expect(moreMeanings[String(writerId)]).toEqual([
      "a fourth gloss that must be dropped",
    ]);
    // a word with nothing has no flag and no entry
    const bare = lemmas.find((lemma) => lemma.detailFlags === undefined);
    expect(bare).toBeDefined();
  });

  it("gives byte-identical files when built twice", async () => {
    const first = await buildDataset(OPTIONS);
    const second = await buildDataset(OPTIONS);
    expect(second.files).toEqual(first.files);
    expect(second.summary).toBe(first.summary);
  });

  it("prints the coverage and each method's score on the fixture", async () => {
    const { summary } = await buildDataset(OPTIONS);
    expect(summary).toContain("lemmas by root source");
    expect(summary).toMatch(/explicit\s+7\b/);
    expect(summary).toMatch(/inherit-from-verb\s+2\b/);
    expect(summary).toMatch(/no root known\s+6\b/);
    expect(summary).toMatch(/verb-forms\s+95\.0%\s+100\.0%/);
    expect(summary).toContain("noun patterns enabled: 0 of");
    expect(summary).toMatch(/search total\s+0\.00 MB\s+\(budget 3\.00 MB\)/);
    expect(summary).toContain("word details");
    expect(summary).toMatch(/more meanings\s+1 words/);
    expect(summary).toMatch(
      /more-meanings\.json\s+0\.00 MB\s+\(limit 0\.60 MB\)/,
    );
  });

  it("stops with an error naming the missing dump", async () => {
    await expect(
      buildDataset({
        ...OPTIONS,
        dumpPath: join(import.meta.dirname, "nope.jsonl"),
      }),
    ).rejects.toBeInstanceOf(DumpFileError);
  });
});

describe("replaceOutput", () => {
  let scratchDir: string;

  beforeAll(async () => {
    scratchDir = await mkdtemp(join(tmpdir(), "rhizai-build-"));
  });

  afterAll(async () => {
    await rm(scratchDir, { recursive: true, force: true });
  });

  it("replaces the old output and leaves no temporary folder", async () => {
    const outDir = join(scratchDir, "generated");
    await replaceOutput(outDir, { "old.json": "[]\n" });
    await replaceOutput(outDir, { "new.json": "[1]\n" });
    expect(await readdir(outDir)).toEqual(["new.json"]);
    expect(await readFile(join(outDir, "new.json"), "utf8")).toBe("[1]\n");
    expect(await readdir(scratchDir)).toEqual(["generated"]);
  });

  it("keeps the existing output when the new files cannot be written", async () => {
    const outDir = join(scratchDir, "kept");
    await replaceOutput(outDir, { "keep.json": "[]\n" });
    // a file name with a missing folder in it cannot be written
    await expect(
      replaceOutput(outDir, { "missing-folder/x.json": "[]\n" }),
    ).rejects.toThrow();
    expect(await readdir(outDir)).toEqual(["keep.json"]);
  });
});
