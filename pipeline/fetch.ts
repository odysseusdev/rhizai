import { createWriteStream } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { Readable, Transform, type TransformCallback } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeWebReadableStream } from "node:stream/web";
import { createGunzip } from "node:zlib";
import { asRecord } from "./json";
import { CACHE_DIR, DUMP_META_PATH, DUMP_PATH } from "./paths";

/** where kaikki publishes the raw wiktextract dump of english wiktionary, every language in one gzipped jsonl file */
const DUMP_URL: string =
  "https://kaikki.org/dictionary/raw-wiktextract-data.jsonl.gz";

/** the languages kept from the raw dump, by their wiktextract `lang_code` */
const DUMP_LANGUAGE_CODES: readonly string[] = ["ar"];

/** the byte value of a line feed, where each dump line ends */
const LINE_FEED: number = 0x0a;

/** the sidecar written next to the dump */
type DumpMeta = {
  /** dump date as calver, e.g. "2026.10.30" */
  dataVersion: string;
  sourceUrl: string;
};

/** raised when a raw dump line that mentions a kept language is not valid json */
export class RawDumpLineError extends Error {
  /**
   * @param lineNumber the 1-based line of the unzipped dump that failed
   * @param reason the parser's message
   */
  constructor(
    readonly lineNumber: number,
    reason: string,
  ) {
    super(`bad json in the raw dump at line ${lineNumber}: ${reason}`);
    this.name = "RawDumpLineError";
  }
}

/**
 * turns a date into a calver string, using the UTC calendar day.
 * @param date the dump date
 * @returns calver as `YYYY.MM.DD`, e.g. `2026.10.30`
 */
export function dateToCalver(date: Date): string {
  const year: string = String(date.getUTCFullYear());
  const month: string = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day: string = String(date.getUTCDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

/**
 * reads the dump date out of a Last-Modified header.
 * @param lastModified the raw header value, e.g. `Fri, 30 Oct 2026 23:38:50 GMT`
 * @returns calver as `YYYY.MM.DD`
 * @throws {Error} when the header is missing or not a date
 */
export function lastModifiedToCalver(lastModified: string | null): string {
  if (lastModified === null) {
    throw new Error(
      "the server sent no Last-Modified header, so the dump date is unknown",
    );
  }
  const date: Date = new Date(lastModified);
  if (Number.isNaN(date.getTime())) {
    throw new Error(
      `could not read a date from Last-Modified "${lastModified}"`,
    );
  }
  return dateToCalver(date);
}

/**
 * decides whether one raw dump line is an entry in one of the kept languages.
 * a quick text check comes first, so most lines are never parsed. the text check alone is not enough: translations
 * and descendants carry their own `lang_code`, so an english entry with an arabic translation mentions `"ar"` too.
 * only the entry's own, top-level `lang_code` counts.
 * @param line one line of the unzipped dump, without its line feed
 * @param lineNumber the 1-based line it came from, for the error
 * @param languageCodes the `lang_code` values to keep
 * @returns true when the entry's own language is one of the codes
 * @throws {RawDumpLineError} when a line that passes the text check is not valid json
 */
export function isLineForLanguages(
  line: Buffer,
  lineNumber: number,
  languageCodes: readonly string[],
): boolean {
  const mentionsLanguage: boolean = languageCodes.some((code) =>
    line.includes(`"lang_code": "${code}"`),
  );
  if (!mentionsLanguage) {
    return false;
  }
  let value: unknown;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch (error) {
    throw new RawDumpLineError(
      lineNumber,
      error instanceof Error ? error.message : String(error),
    );
  }
  const languageCode: unknown = asRecord(value)?.lang_code;
  return (
    typeof languageCode === "string" && languageCodes.includes(languageCode)
  );
}

/**
 * a stream step that passes on only the dump lines for the kept languages, byte for byte, and counts them.
 * it works on raw bytes rather than text, so a character split across two chunks is never mangled.
 */
export class LanguageLineFilter extends Transform {
  /** how many lines have been passed on so far */
  keptCount: number = 0;
  /** the start of a line whose line feed has not arrived yet */
  private pendingBytes: Buffer = Buffer.alloc(0);
  /** the 1-based number of the last line read */
  private lineNumber: number = 0;

  /**
   * @param languageCodes the `lang_code` values to keep
   */
  constructor(private readonly languageCodes: readonly string[]) {
    super();
  }

  /**
   * splits a chunk into whole lines and passes on the ones to keep. a line cut off at the end waits for the next chunk.
   * @param chunk the next bytes of the unzipped dump
   * @param _encoding unused, the stream carries bytes
   * @param callback called once the chunk is handled, with an error when a line could not be read
   * @returns nothing
   */
  override _transform(
    chunk: Buffer,
    _encoding: BufferEncoding,
    callback: TransformCallback,
  ): void {
    try {
      const bytes: Buffer =
        this.pendingBytes.length === 0
          ? chunk
          : Buffer.concat([this.pendingBytes, chunk]);
      let lineStart = 0;
      let lineFeed: number = bytes.indexOf(LINE_FEED, lineStart);
      while (lineFeed !== -1) {
        this.handleLine(bytes.subarray(lineStart, lineFeed + 1));
        lineStart = lineFeed + 1;
        lineFeed = bytes.indexOf(LINE_FEED, lineStart);
      }
      // copied so the leftover does not keep the whole chunk alive
      this.pendingBytes = Buffer.from(bytes.subarray(lineStart));
      callback();
    } catch (error) {
      callback(error instanceof Error ? error : new Error(String(error)));
    }
  }

  /**
   * handles a last line that has no line feed after it. it is passed on with one added, so the output is whole lines.
   * @param callback called once done, with an error when the line could not be read
   * @returns nothing
   */
  override _flush(callback: TransformCallback): void {
    try {
      if (this.pendingBytes.length > 0) {
        this.handleLine(
          Buffer.concat([this.pendingBytes, Buffer.from([LINE_FEED])]),
        );
        this.pendingBytes = Buffer.alloc(0);
      }
      callback();
    } catch (error) {
      callback(error instanceof Error ? error : new Error(String(error)));
    }
  }

  /**
   * passes on one line, line feed included, when it is for a kept language.
   * @param lineWithFeed the line and its trailing line feed
   * @returns nothing
   */
  private handleLine(lineWithFeed: Buffer): void {
    this.lineNumber += 1;
    const line: Buffer = lineWithFeed.subarray(0, lineWithFeed.length - 1);
    if (isLineForLanguages(line, this.lineNumber, this.languageCodes)) {
      this.push(lineWithFeed);
      this.keptCount += 1;
    }
  }
}

/** what saving a filtered dump needs */
type SaveFilteredDumpOptions = {
  /** the gzipped raw dump as it downloads */
  gzippedDump: Readable;
  /** where the filtered dump goes */
  dumpPath: string;
  /** where its sidecar goes */
  metaPath: string;
  /** the sidecar to write */
  meta: DumpMeta;
  /** the `lang_code` values to keep */
  languageCodes: readonly string[];
};

/**
 * unzips the raw dump as it streams, keeps the lines for the chosen languages, and swaps the result and its sidecar
 * into place. everything goes to `.part` files first, so a failure, or a dump with no entries for the languages,
 * leaves the old dump and sidecar as they were.
 * @param options the stream, the paths, the sidecar and the languages
 * @returns how many entries were kept
 * @throws {RawDumpLineError} when a line for a kept language is not valid json
 * @throws {Error} when the stream is not valid gzip, the download breaks, or no entries were found
 */
export async function saveFilteredDump(
  options: SaveFilteredDumpOptions,
): Promise<number> {
  const partialPath = `${options.dumpPath}.part`;
  const partialMetaPath = `${options.metaPath}.part`;
  try {
    const keptCount: number = await streamFilteredDump(options, partialPath);
    if (keptCount === 0) {
      throw new Error(
        `no entries found for ${options.languageCodes.join(", ")} in ${options.meta.sourceUrl}`,
      );
    }
    await writeFile(
      partialMetaPath,
      `${JSON.stringify(options.meta, null, 2)}\n`,
    );
    await swapDumpIntoPlace(options, partialPath, partialMetaPath);
    return keptCount;
  } finally {
    // a no-op after a successful swap, since both files have been moved
    await rm(partialPath, { force: true });
    await rm(partialMetaPath, { force: true });
  }
}

/**
 * runs the download through gunzip and the language filter into the partial file.
 * @param options the stream, the sidecar (for its url) and the languages
 * @param partialPath where the filtered lines go
 * @returns how many entries were kept
 * @throws {RawDumpLineError} when a line for a kept language is not valid json
 * @throws {Error} naming the url, with the original error as its cause, when the download breaks or is not valid gzip
 */
async function streamFilteredDump(
  options: SaveFilteredDumpOptions,
  partialPath: string,
): Promise<number> {
  const filter = new LanguageLineFilter(options.languageCodes);
  try {
    await pipeline(
      options.gzippedDump,
      createGunzip(),
      filter,
      createWriteStream(partialPath),
    );
  } catch (error) {
    if (error instanceof RawDumpLineError) {
      throw error;
    }
    const reason: string =
      error instanceof Error ? error.message : String(error);
    throw new Error(
      `could not read the dump from ${options.meta.sourceUrl}: ${reason}`,
      { cause: error },
    );
  }
  return filter.keptCount;
}

/**
 * moves the new dump and sidecar into place. the old dump is moved aside first and put back if either move fails,
 * so the dump and sidecar on disk always belong together.
 * @param options the final paths
 * @param partialPath the new dump
 * @param partialMetaPath the new sidecar
 * @returns nothing
 */
async function swapDumpIntoPlace(
  options: SaveFilteredDumpOptions,
  partialPath: string,
  partialMetaPath: string,
): Promise<void> {
  const previousPath = `${options.dumpPath}.previous`;
  await rm(previousPath, { force: true });
  let movedAside = false;
  try {
    await rename(options.dumpPath, previousPath);
    movedAside = true;
  } catch (error) {
    // as: node's fs errors carry a `code`, which the plain Error type does not declare
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
  try {
    await rename(partialPath, options.dumpPath);
    // the sidecar goes last: until it moves, the old sidecar still matches the old dump, which is put back on failure
    await rename(partialMetaPath, options.metaPath);
  } catch (error) {
    if (movedAside) {
      await rename(previousPath, options.dumpPath);
    } else {
      await rm(options.dumpPath, { force: true });
    }
    throw error;
  }
  await rm(previousPath, { force: true });
}

/** what a finished fetch reports */
type FetchResult = {
  meta: DumpMeta;
  /** how many entries were kept */
  keptCount: number;
};

/**
 * downloads the raw dump, keeps the entries for `DUMP_LANGUAGE_CODES` in `.cache/`, and writes the sidecar with its date.
 * @returns the sidecar that was written and the number of entries kept
 * @throws {Error} when the request fails, the date cannot be read, or no entries were found
 */
async function fetchDump(): Promise<FetchResult> {
  const response: Response = await fetch(DUMP_URL);
  if (!response.ok || response.body === null) {
    throw new Error(`could not download ${DUMP_URL}: http ${response.status}`);
  }
  const meta: DumpMeta = {
    dataVersion: lastModifiedToCalver(response.headers.get("last-modified")),
    sourceUrl: DUMP_URL,
  };

  await mkdir(CACHE_DIR, { recursive: true });
  const keptCount: number = await saveFilteredDump({
    // as: the dom and node web stream types differ only in declarations, the runtime object is the same
    gzippedDump: Readable.fromWeb(response.body as NodeWebReadableStream),
    dumpPath: DUMP_PATH,
    metaPath: DUMP_META_PATH,
    meta,
    languageCodes: DUMP_LANGUAGE_CODES,
  });
  return { meta, keptCount };
}

if (import.meta.main) {
  try {
    console.log(
      `downloading ${DUMP_URL} and keeping ${DUMP_LANGUAGE_CODES.join(", ")} entries, this takes around ten minutes ...`,
    );
    const result: FetchResult = await fetchDump();
    console.log(
      `saved ${DUMP_PATH}: ${result.keptCount} entries, data version ${result.meta.dataVersion}`,
    );
  } catch (error) {
    console.error(
      `fetch failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}
