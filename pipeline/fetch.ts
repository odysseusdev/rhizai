import { createWriteStream } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeWebReadableStream } from "node:stream/web";
import { CACHE_DIR, DUMP_META_PATH, DUMP_PATH } from "./paths";

/** where the arabic dump is published */
export const DUMP_URL: string =
  "https://kaikki.org/dictionary/Arabic/kaikki.org-dictionary-Arabic.jsonl";

/** the sidecar written next to the dump */
export type DumpMeta = {
  /** dump date as calver, e.g. "2026.10.30" */
  dataVersion: string;
  sourceUrl: string;
};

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
 * converts an iso date (`2026-10-30`) to calver (`2026.10.30`).
 * @param isoDate a `YYYY-MM-DD` date
 * @returns calver as `YYYY.MM.DD`
 * @throws {Error} when the input is not a `YYYY-MM-DD` date
 */
export function isoDateToCalver(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    throw new Error(`expected a YYYY-MM-DD date, got "${isoDate}"`);
  }
  return isoDate.replaceAll("-", ".");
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
 * downloads the dump into `.cache/` and writes the sidecar with its date.
 * the download goes to a temporary file first, so a failed run never leaves a half-written dump.
 * @returns the sidecar that was written
 * @throws {Error} when the request fails or the date cannot be read
 */
export async function fetchDump(): Promise<DumpMeta> {
  const response: Response = await fetch(DUMP_URL);
  if (!response.ok || response.body === null) {
    throw new Error(`could not download ${DUMP_URL}: http ${response.status}`);
  }
  const dataVersion: string = lastModifiedToCalver(
    response.headers.get("last-modified"),
  );

  await mkdir(CACHE_DIR, { recursive: true });
  const partialPath = `${DUMP_PATH}.part`;
  try {
    // as: the dom and node web stream types differ only in declarations, the runtime object is the same
    const body = Readable.fromWeb(response.body as NodeWebReadableStream);
    await pipeline(body, createWriteStream(partialPath));
    // the sidecar is written before the dump is swapped in, so a failure never leaves a new dump beside an old date
    const meta: DumpMeta = { dataVersion, sourceUrl: DUMP_URL };
    const partialMetaPath = `${DUMP_META_PATH}.part`;
    await writeFile(partialMetaPath, `${JSON.stringify(meta, null, 2)}\n`);
    await rename(partialPath, DUMP_PATH);
    await rename(partialMetaPath, DUMP_META_PATH);
    return meta;
  } catch (error) {
    await rm(partialPath, { force: true });
    await rm(`${DUMP_META_PATH}.part`, { force: true });
    throw error;
  }
}

if (import.meta.main) {
  try {
    console.log(`downloading ${DUMP_URL} ...`);
    const meta: DumpMeta = await fetchDump();
    console.log(`saved ${DUMP_PATH}, data version ${meta.dataVersion}`);
  } catch (error) {
    console.error(
      `fetch failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}
