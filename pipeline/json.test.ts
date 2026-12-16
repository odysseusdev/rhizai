import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { asRecord, readCuratedJson } from "./json";

/** an error that keeps its problems, like the curated file errors */
class ProblemsError extends Error {
  /** @param problems one message per problem */
  constructor(readonly problems: string[]) {
    super(problems.join("; "));
  }
}

describe("asRecord", () => {
  it("passes a plain object through", () => {
    const value = { root: "ك ت ب" };
    expect(asRecord(value)).toBe(value);
  });

  it("turns anything else into null", () => {
    expect(asRecord(null)).toBeNull();
    expect(asRecord([])).toBeNull();
    expect(asRecord("text")).toBeNull();
    expect(asRecord(3)).toBeNull();
  });
});

describe("readCuratedJson", () => {
  let scratchDir: string;

  beforeEach(async () => {
    scratchDir = await mkdtemp(join(tmpdir(), "rhizai-json-"));
  });

  afterEach(async () => {
    await rm(scratchDir, { recursive: true, force: true });
  });

  it("parses a valid file", async () => {
    const filePath: string = join(scratchDir, "valid.json");
    await writeFile(filePath, '[{ "gloss": "writing" }]');
    await expect(
      readCuratedJson(filePath, (problems) => new ProblemsError(problems)),
    ).resolves.toEqual([{ gloss: "writing" }]);
  });

  it("throws the caller's error, naming the file, for bad json", async () => {
    const filePath: string = join(scratchDir, "broken.json");
    await writeFile(filePath, "[{ gloss: ");
    const reading: Promise<unknown> = readCuratedJson(
      filePath,
      (problems) => new ProblemsError(problems),
    );
    await expect(reading).rejects.toBeInstanceOf(ProblemsError);
    await expect(reading).rejects.toThrow(`${filePath} is not valid json`);
  });
});
