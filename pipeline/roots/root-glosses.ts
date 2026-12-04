import { readFile } from "node:fs/promises";

/** one hand-written root entry in data/curated/root-glosses.json */
export type RootGlossEntry = {
  /** root letters separated by spaces, e.g. "ك ت ب" */
  root: string;
  /** the root's core idea in plain english, e.g. "writing" */
  gloss: string;
};

/** raised when the curated gloss file is not valid, with every problem listed */
export class RootGlossError extends Error {
  /**
   * @param problems one message per problem found
   */
  constructor(readonly problems: string[]) {
    super(`root-glosses.json is not valid:\n- ${problems.join("\n- ")}`);
    this.name = "RootGlossError";
  }
}

/** three or four arabic letters separated by single spaces, as written in the dump */
const ROOT_PATTERN: RegExp = /^[ء-ي]( [ء-ي]){2,3}$/;

/**
 * checks the curated gloss list and turns it into a lookup.
 * rules: a list of `{ root, gloss }`, roots written as spaced arabic letters, no duplicate roots, no empty gloss.
 * @param value the parsed json
 * @returns root letters to gloss
 * @throws {RootGlossError} listing every problem, not just the first
 */
export function validateRootGlosses(value: unknown): Map<string, string> {
  if (!Array.isArray(value)) {
    throw new RootGlossError([
      "the file must be a list of { root, gloss } entries",
    ]);
  }
  const problems: string[] = [];
  const glosses: Map<string, string> = new Map();
  value.forEach((item: unknown, position: number) => {
    const where = `entry ${position + 1}`;
    const record =
      typeof item === "object" && item !== null
        ? // as: narrowed to a non-null object just above, and every field is checked below
          (item as Record<string, unknown>)
        : null;
    if (
      record === null ||
      typeof record.root !== "string" ||
      typeof record.gloss !== "string"
    ) {
      problems.push(`${where}: needs a string root and a string gloss`);
      return;
    }
    const before: number = problems.length;
    if (!ROOT_PATTERN.test(record.root)) {
      problems.push(
        `${where}: root "${record.root}" must be 3 or 4 arabic letters separated by spaces`,
      );
    } else if (glosses.has(record.root)) {
      problems.push(`${where}: duplicate root "${record.root}"`);
    }
    if (record.gloss.trim() === "") {
      problems.push(`${where}: gloss for "${record.root}" is empty`);
    }
    if (problems.length === before) {
      glosses.set(record.root, record.gloss.trim());
    }
  });
  if (problems.length > 0) {
    throw new RootGlossError(problems);
  }
  return glosses;
}

/**
 * reads and validates the curated gloss file.
 * @param filePath path to root-glosses.json
 * @returns root letters to gloss
 * @throws {RootGlossError} when the file is not valid
 */
export async function loadRootGlosses(
  filePath: string,
): Promise<Map<string, string>> {
  const text: string = await readFile(filePath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new RootGlossError([
      `${filePath} is not valid json: ${error instanceof Error ? error.message : String(error)}`,
    ]);
  }
  return validateRootGlosses(parsed);
}
