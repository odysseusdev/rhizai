import type { Manifest } from "./schema";

export type SchemaCheck =
  | { ok: true }
  | { ok: false; expected: number; found: number };

/**
 * checks that the dataset was built for the schema this code understands.
 * @param manifest the dataset manifest
 * @param expectedVersion the schema version the code understands
 * @returns ok, or a mismatch with both versions so a caller can report them
 */
export function checkSchemaVersion(
  manifest: Pick<Manifest, "schemaVersion">,
  expectedVersion: number,
): SchemaCheck {
  if (manifest.schemaVersion === expectedVersion) {
    return { ok: true };
  }
  return {
    ok: false,
    expected: expectedVersion,
    found: manifest.schemaVersion,
  };
}
