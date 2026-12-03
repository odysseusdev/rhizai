import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createInterface } from "node:readline";

/** raised when the dump file is missing or is not a readable file */
export class DumpFileError extends Error {
  /**
   * @param filePath the path that could not be read
   * @param reason a short description of what went wrong
   */
  constructor(
    readonly filePath: string,
    reason: string,
  ) {
    super(`cannot read dump file ${filePath}: ${reason}`);
    this.name = "DumpFileError";
  }
}

/** raised when a line of the dump is not valid json */
export class DumpLineError extends Error {
  /**
   * @param filePath the dump being read
   * @param lineNumber the 1-based line that failed to parse
   * @param reason the parser's message
   */
  constructor(
    readonly filePath: string,
    readonly lineNumber: number,
    reason: string,
  ) {
    super(`bad json in ${filePath} at line ${lineNumber}: ${reason}`);
    this.name = "DumpLineError";
  }
}

/** one parsed line of the dump, with its 1-based line number */
export type DumpLine = {
  lineNumber: number;
  value: unknown;
};

/**
 * streams a jsonl dump one line at a time, so the whole file is never held in memory.
 * blank lines are skipped but still counted, so line numbers match the file.
 * this only reads, it never writes anything, so a failure leaves existing output untouched.
 * @param filePath path to the jsonl dump
 * @returns each parsed line in file order
 * @throws {DumpFileError} when the file is missing or not a file
 * @throws {DumpLineError} when a line is not valid json
 */
export async function* streamDump(filePath: string): AsyncGenerator<DumpLine> {
  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      throw new DumpFileError(filePath, "not a file");
    }
  } catch (error) {
    if (error instanceof DumpFileError) {
      throw error;
    }
    const reason: string =
      error instanceof Error ? error.message : String(error);
    throw new DumpFileError(filePath, reason);
  }

  const lines = createInterface({
    input: createReadStream(filePath, { encoding: "utf8" }),
    crlfDelay: Number.POSITIVE_INFINITY,
  });

  let lineNumber = 0;
  for await (const line of lines) {
    lineNumber += 1;
    if (line.trim() === "") {
      continue;
    }
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch (error) {
      const reason: string =
        error instanceof Error ? error.message : String(error);
      throw new DumpLineError(filePath, lineNumber, reason);
    }
    yield { lineNumber, value };
  }
}
