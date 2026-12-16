import { readFile } from "node:fs/promises";

/**
 * @param value anything parsed from json
 * @returns the value as a plain object, or null if it is not one
 */
export function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    // as: narrowed to a non-null, non-array object just above
    return value as Record<string, unknown>;
  }
  return null;
}

/**
 * reads and parses a hand-written json file, turning bad json into the caller's own error.
 * @param filePath the file to read
 * @param toError makes the error to throw from a list of problems
 * @returns the parsed json, not yet checked
 * @throws the caller's error when the file is not valid json
 */
export async function readCuratedJson(
  filePath: string,
  toError: (problems: string[]) => Error,
): Promise<unknown> {
  const text: string = await readFile(filePath, "utf8");
  try {
    return JSON.parse(text);
  } catch (error) {
    throw toError([
      `${filePath} is not valid json: ${error instanceof Error ? error.message : String(error)}`,
    ]);
  }
}
