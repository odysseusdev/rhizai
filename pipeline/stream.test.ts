import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  DumpFileError,
  type DumpLine,
  DumpLineError,
  streamDump,
} from "./stream";

const FIXTURE_PATH: string = join(
  import.meta.dirname,
  "fixtures",
  "dump.jsonl",
);

/**
 * drains a stream into an array.
 * @param filePath path to the jsonl dump
 * @returns every line in order
 */
async function collect(filePath: string): Promise<DumpLine[]> {
  const lines: DumpLine[] = [];
  for await (const line of streamDump(filePath)) {
    lines.push(line);
  }
  return lines;
}

describe("streamDump", () => {
  let scratchDir: string;

  beforeAll(async () => {
    scratchDir = await mkdtemp(join(tmpdir(), "rhizai-stream-"));
  });

  afterAll(async () => {
    await rm(scratchDir, { recursive: true, force: true });
  });

  it("streams every fixture line in file order", async () => {
    const raw: string = await readFile(FIXTURE_PATH, "utf8");
    const expectedWords: string[] = raw
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => (JSON.parse(line) as { word: string }).word);

    const lines: DumpLine[] = await collect(FIXTURE_PATH);

    expect(lines.length).toBe(expectedWords.length);
    expect(lines.map((line) => (line.value as { word: string }).word)).toEqual(
      expectedWords,
    );
    expect(lines.map((line) => line.lineNumber)).toEqual(
      expectedWords.map((_, index) => index + 1),
    );
  });

  it("stops with an error naming a missing file", async () => {
    const missing: string = join(scratchDir, "nope.jsonl");
    await expect(collect(missing)).rejects.toThrow(DumpFileError);
    await expect(collect(missing)).rejects.toThrow(missing);
  });

  it("stops with an error naming the line of a malformed line", async () => {
    const badPath: string = join(scratchDir, "bad.jsonl");
    await writeFile(
      badPath,
      '{"word":"a"}\n{"word":"b"}\n{not json}\n{"word":"d"}\n',
    );

    const seen: unknown[] = [];
    let caught: unknown;
    try {
      for await (const line of streamDump(badPath)) {
        seen.push(line.value);
      }
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(DumpLineError);
    expect((caught as DumpLineError).lineNumber).toBe(3);
    expect((caught as DumpLineError).message).toContain("line 3");
    // lines before the bad one were streamed, nothing after it
    expect(seen).toEqual([{ word: "a" }, { word: "b" }]);
  });

  it("skips blank lines but keeps line numbers true to the file", async () => {
    const blankPath: string = join(scratchDir, "blank.jsonl");
    await writeFile(blankPath, '{"n":1}\n\n{"n":2}\n');
    const lines: DumpLine[] = await collect(blankPath);
    expect(lines.map((line) => line.lineNumber)).toEqual([1, 3]);
  });

  it("rejects a directory as not a file", async () => {
    await expect(collect(scratchDir)).rejects.toThrow(DumpFileError);
  });
});
