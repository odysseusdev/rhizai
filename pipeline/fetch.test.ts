import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { gzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  dateToCalver,
  isLineForLanguages,
  LanguageLineFilter,
  lastModifiedToCalver,
  RawDumpLineError,
  saveFilteredDump,
} from "./fetch";

/** an arabic entry, written the way the raw dump writes it */
const ARABIC_LINE: string =
  '{"word": "كتاب", "lang_code": "ar", "pos": "noun", "senses": [{"glosses": ["book"]}]}';

/** an english entry whose arabic translation mentions `"ar"` too */
const ENGLISH_LINE: string =
  '{"word": "book", "lang_code": "en", "pos": "noun", "translations": [{"lang_code": "ar", "word": "كتاب"}]}';

/** an egyptian arabic entry */
const EGYPTIAN_LINE: string =
  '{"word": "قال", "lang_code": "arz", "pos": "verb", "senses": [{"glosses": ["to say"]}]}';

describe("calver conversion", () => {
  it("zero pads single digit months and days", () => {
    expect(dateToCalver(new Date("2026-03-05T12:00:00Z"))).toBe("2026.03.05");
  });

  it("reads the real Last-Modified header from kaikki", () => {
    expect(lastModifiedToCalver("Fri, 30 Oct 2026 20:48:24 GMT")).toBe(
      "2026.10.30",
    );
  });

  it("uses the utc day, not the local one", () => {
    expect(lastModifiedToCalver("Sat, 31 Oct 2026 00:30:00 GMT")).toBe(
      "2026.10.31",
    );
  });

  it("errors when the header is missing", () => {
    expect(() => lastModifiedToCalver(null)).toThrow("no Last-Modified");
  });

  it("errors when the header is not a date", () => {
    expect(() => lastModifiedToCalver("not a date")).toThrow(
      "could not read a date",
    );
  });
});

describe("the line check", () => {
  it("keeps an arabic entry", () => {
    expect(isLineForLanguages(Buffer.from(ARABIC_LINE), 1, ["ar"])).toBe(true);
  });

  it("drops an english entry that only has an arabic translation", () => {
    expect(isLineForLanguages(Buffer.from(ENGLISH_LINE), 1, ["ar"])).toBe(
      false,
    );
  });

  it("drops an egyptian entry while only arabic is kept", () => {
    expect(isLineForLanguages(Buffer.from(EGYPTIAN_LINE), 1, ["ar"])).toBe(
      false,
    );
  });

  it("keeps an egyptian entry once its code is in the list", () => {
    expect(
      isLineForLanguages(Buffer.from(EGYPTIAN_LINE), 1, ["ar", "arz"]),
    ).toBe(true);
  });

  it("names the line when a line that mentions arabic is not valid json", () => {
    const brokenLine = Buffer.from('{"lang_code": "ar", "word": ');
    expect(() => isLineForLanguages(brokenLine, 7, ["ar"])).toThrow(
      RawDumpLineError,
    );
    expect(() => isLineForLanguages(brokenLine, 7, ["ar"])).toThrow("line 7");
  });

  it("never parses a line that does not mention a kept language", () => {
    expect(isLineForLanguages(Buffer.from("not json at all"), 1, ["ar"])).toBe(
      false,
    );
  });
});

/**
 * runs chunks of bytes through a filter and collects what comes out.
 * @param chunks the input, in the chunks the stream should see
 * @returns the output text and the filter's kept count
 */
async function runFilter(
  chunks: Buffer[],
): Promise<{ output: string; keptCount: number }> {
  const filter = new LanguageLineFilter(["ar"]);
  const outputChunks: Buffer[] = [];
  await pipeline(Readable.from(chunks), filter, async (source) => {
    for await (const chunk of source) {
      outputChunks.push(chunk);
    }
  });
  return {
    output: Buffer.concat(outputChunks).toString("utf8"),
    keptCount: filter.keptCount,
  };
}

describe("the line filter", () => {
  it("passes on only the arabic lines, byte for byte, and counts them", async () => {
    const input = Buffer.from(
      `${ENGLISH_LINE}\n${ARABIC_LINE}\n${EGYPTIAN_LINE}\n${ARABIC_LINE}\n`,
    );
    const result = await runFilter([input]);
    expect(result.output).toBe(`${ARABIC_LINE}\n${ARABIC_LINE}\n`);
    expect(result.keptCount).toBe(2);
  });

  it("joins lines split across chunks, even inside an arabic letter", async () => {
    const input = Buffer.from(`${ENGLISH_LINE}\n${ARABIC_LINE}\n`);
    // the first byte of كتاب sits in one chunk and its second byte in the next
    const splitAt: number =
      input.indexOf(Buffer.from("كتاب"), ENGLISH_LINE.length) + 1;
    const result = await runFilter([
      input.subarray(0, splitAt),
      input.subarray(splitAt),
    ]);
    expect(result.output).toBe(`${ARABIC_LINE}\n`);
    expect(result.keptCount).toBe(1);
  });

  it("keeps a last line with no line feed after it, adding one", async () => {
    const result = await runFilter([
      Buffer.from(`${ENGLISH_LINE}\n${ARABIC_LINE}`),
    ]);
    expect(result.output).toBe(`${ARABIC_LINE}\n`);
    expect(result.keptCount).toBe(1);
  });
});

describe("saving a filtered dump", () => {
  let folder: string;

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "rhizai-fetch-"));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  /**
   * saves a download into the temp folder.
   * @param gzippedDump the download stream
   * @returns the kept count
   */
  function saveFrom(gzippedDump: Readable): Promise<number> {
    return saveFilteredDump({
      gzippedDump,
      dumpPath: join(folder, "dump.jsonl"),
      metaPath: join(folder, "dump.meta.json"),
      meta: {
        dataVersion: "2026.10.30",
        sourceUrl: "https://example.test/raw.jsonl.gz",
      },
      languageCodes: ["ar"],
    });
  }

  /**
   * saves a gzipped dump of the given lines into the temp folder.
   * @param lines the dump's lines
   * @returns the kept count
   */
  function save(lines: string[]): Promise<number> {
    return saveFrom(Readable.from([gzipSync(`${lines.join("\n")}\n`)]));
  }

  it("unzips the dump and writes only the arabic lines with the sidecar", async () => {
    const keptCount: number = await save([
      ENGLISH_LINE,
      ARABIC_LINE,
      EGYPTIAN_LINE,
    ]);
    expect(keptCount).toBe(1);
    expect(await readFile(join(folder, "dump.jsonl"), "utf8")).toBe(
      `${ARABIC_LINE}\n`,
    );
    const meta: unknown = JSON.parse(
      await readFile(join(folder, "dump.meta.json"), "utf8"),
    );
    expect(meta).toEqual({
      dataVersion: "2026.10.30",
      sourceUrl: "https://example.test/raw.jsonl.gz",
    });
  });

  it("fails when no arabic entries are found, leaving the old dump and sidecar", async () => {
    await writeFile(join(folder, "dump.jsonl"), "old dump\n");
    await writeFile(join(folder, "dump.meta.json"), "old meta\n");
    await expect(save([ENGLISH_LINE, EGYPTIAN_LINE])).rejects.toThrow(
      "no entries found for ar",
    );
    expect(await readFile(join(folder, "dump.jsonl"), "utf8")).toBe(
      "old dump\n",
    );
    expect(await readFile(join(folder, "dump.meta.json"), "utf8")).toBe(
      "old meta\n",
    );
    await expect(readFile(join(folder, "dump.jsonl.part"))).rejects.toThrow();
  });

  /**
   * puts an old dump and sidecar in the temp folder, as a previous fetch would have left them.
   * @returns nothing
   */
  async function writeOldFiles(): Promise<void> {
    await writeFile(join(folder, "dump.jsonl"), "old dump\n");
    await writeFile(join(folder, "dump.meta.json"), "old meta\n");
  }

  /**
   * checks the old dump and sidecar are untouched and no partial or set-aside files are left.
   * @returns nothing
   */
  async function expectOldFilesKept(): Promise<void> {
    expect(await readFile(join(folder, "dump.jsonl"), "utf8")).toBe(
      "old dump\n",
    );
    expect(await readFile(join(folder, "dump.meta.json"), "utf8")).toBe(
      "old meta\n",
    );
    expect((await readdir(folder)).sort()).toEqual([
      "dump.jsonl",
      "dump.meta.json",
    ]);
  }

  it("fails on a download that is not gzip, naming the url and keeping the old files", async () => {
    await writeOldFiles();
    await expect(
      saveFrom(Readable.from([Buffer.from(`${ARABIC_LINE}\n`)])),
    ).rejects.toThrow(
      "could not read the dump from https://example.test/raw.jsonl.gz",
    );
    await expectOldFilesKept();
  });

  it("fails when the download drops part way, naming the url and keeping the old files", async () => {
    await writeOldFiles();
    const gzipped: Buffer = gzipSync(`${ARABIC_LINE}\n${ARABIC_LINE}\n`);
    const droppingDownload = new Readable({
      read(): void {
        this.push(gzipped.subarray(0, gzipped.length / 2));
        this.destroy(new Error("terminated"));
      },
    });
    await expect(saveFrom(droppingDownload)).rejects.toThrow(
      "could not read the dump from https://example.test/raw.jsonl.gz: terminated",
    );
    await expectOldFilesKept();
  });
});
