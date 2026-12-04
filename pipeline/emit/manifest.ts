import { readFile } from "node:fs/promises";
import { type Manifest, SCHEMA_VERSION } from "../../src/lib/schema";
import { PIPELINE_VERSION } from "../version";

/** where the data comes from, for the manifest and the app's about screen */
export const DATA_SOURCE: string =
  "kaikki.org Arabic dictionary extract of English Wiktionary (wiktextract)";

/** the licence the shipped data is under, including derived roots and curated meanings */
export const DATA_LICENCE: string = "CC BY-SA 4.0";

/** a dump date written as calver, e.g. 2026.10.30 */
const CALVER: RegExp = /^\d{4}\.\d{2}\.\d{2}$/;

/** raised when the build has no usable data version, so it never writes a manifest with a guess */
export class DataVersionError extends Error {
  /** @param reason what is wrong, written so the person running the build knows the fix */
  constructor(reason: string) {
    super(reason);
    this.name = "DataVersionError";
  }
}

/**
 * works out the data version: the override if one is given, otherwise the date `fetch` wrote beside the dump.
 * @param override a calver given on the command line, or undefined
 * @param sidecarPath the sidecar file `fetch` writes
 * @returns the calver
 * @throws {DataVersionError} when neither gives a valid calver
 */
export async function resolveDataVersion(
  override: string | undefined,
  sidecarPath: string,
): Promise<string> {
  if (override !== undefined) {
    if (!CALVER.test(override)) {
      throw new DataVersionError(
        `the data version "${override}" is not a date like 2026.10.30`,
      );
    }
    return override;
  }
  let text: string;
  try {
    text = await readFile(sidecarPath, "utf8");
  } catch {
    // any read failure means the same thing to the person running it: there is no recorded date
    throw new DataVersionError(
      `no data version: ${sidecarPath} is missing. run \`bun run fetch\`, or pass --data-version 2026.10.30`,
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new DataVersionError(`${sidecarPath} is not valid json`);
  }
  const version: unknown =
    typeof parsed === "object" && parsed !== null
      ? // as: narrowed to a non-null object just above, and the field is checked below
        (parsed as Record<string, unknown>).dataVersion
      : undefined;
  if (typeof version !== "string" || !CALVER.test(version)) {
    throw new DataVersionError(
      `${sidecarPath} has no valid dataVersion, like 2026.10.30`,
    );
  }
  return version;
}

/**
 * builds the manifest. it has no build time, so a rebuild stays byte-identical.
 * @param dataVersion the dump date as calver
 * @returns the manifest
 */
export function buildManifest(dataVersion: string): Manifest {
  return {
    dataVersion,
    pipelineVersion: PIPELINE_VERSION,
    schemaVersion: SCHEMA_VERSION,
    source: DATA_SOURCE,
    licence: DATA_LICENCE,
  };
}

/**
 * writes the manifest as json with sorted keys.
 * @param manifest the manifest
 * @returns json text ending in a newline
 */
export function renderManifest(manifest: Manifest): string {
  const sorted: Record<string, unknown> = Object.fromEntries(
    Object.entries(manifest).sort(([left], [right]) => (left < right ? -1 : 1)),
  );
  return `${JSON.stringify(sorted, null, 2)}\n`;
}
