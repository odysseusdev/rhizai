import { brotliCompressSync, constants } from "node:zlib";
import { DETAIL_FILES } from "../../src/lib/schema";

/** the files the search loads must stay under this many bytes compressed (3 MB, counted in thousands, not 1024s) */
export const SIZE_BUDGET_BYTES: number = 3_000_000;

/** each detail file, which loads only when a row is opened, must stay under this many bytes compressed */
export const DETAIL_FILE_BUDGET_BYTES: number = 600_000;

/** the names of the detail files, which are budgeted on their own */
const DETAIL_FILE_NAMES: ReadonlySet<string> = new Set(
  Object.values(DETAIL_FILES),
);

/**
 * @param name a dataset file name
 * @returns true for a detail file, false for a file the search loads
 */
export function isDetailFile(name: string): boolean {
  return DETAIL_FILE_NAMES.has(name);
}

/** raised when a detail file is over its own limit, so the build writes nothing */
export class DetailFileSizeError extends Error {
  /**
   * @param fileName the file that is too big
   * @param bytes its compressed size
   * @param limitBytes the limit it went over
   */
  constructor(
    readonly fileName: string,
    readonly bytes: number,
    readonly limitBytes: number,
  ) {
    super(
      `${fileName} is ${formatMegabytes(bytes)} MB compressed, over its ${formatMegabytes(limitBytes)} MB limit for a detail file`,
    );
    this.name = "DetailFileSizeError";
  }
}

/** raised when the compressed dataset is over budget, so the build writes nothing */
export class SizeBudgetError extends Error {
  /**
   * @param totalBytes the compressed size
   * @param budgetBytes the limit it went over
   * @param perFile compressed size of each file
   */
  constructor(
    readonly totalBytes: number,
    readonly budgetBytes: number,
    readonly perFile: Readonly<Record<string, number>>,
  ) {
    super(
      `the dataset is ${formatMegabytes(totalBytes)} MB compressed, over the ${formatMegabytes(budgetBytes)} MB budget (${Object.entries(
        perFile,
      )
        .map(([name, bytes]) => `${name} ${formatMegabytes(bytes)} MB`)
        .join(", ")})`,
    );
    this.name = "SizeBudgetError";
  }
}

/**
 * @param bytes a size in bytes
 * @returns the size in megabytes with two decimals
 */
export function formatMegabytes(bytes: number): string {
  return (bytes / 1_000_000).toFixed(2);
}

/**
 * measures how big each file is after brotli, which is how the app's host sends them.
 * @param files file name to file text
 * @returns compressed bytes per file
 */
export function measureBrotliSizes(
  files: Readonly<Record<string, string>>,
): Record<string, number> {
  const sizes: Record<string, number> = {};
  for (const [name, text] of Object.entries(files)) {
    const bytes: Buffer = Buffer.from(text);
    sizes[name] = brotliCompressSync(bytes, {
      params: {
        [constants.BROTLI_PARAM_QUALITY]: 11,
        [constants.BROTLI_PARAM_SIZE_HINT]: bytes.length,
      },
    }).length;
  }
  return sizes;
}

/**
 * fails when the files the search loads add up to more than the budget when compressed, or when a detail file is over its own limit.
 * @param files file name to file text
 * @param budgetBytes the limit for the search files, 3 MB unless a test sets a smaller one
 * @param detailBudgetBytes the limit for each detail file
 * @returns compressed bytes per file, when within budget
 * @throws {SizeBudgetError} when the search files are over budget, naming the size
 * @throws {DetailFileSizeError} when a detail file is over its limit
 */
export function assertWithinBudget(
  files: Readonly<Record<string, string>>,
  budgetBytes: number = SIZE_BUDGET_BYTES,
  detailBudgetBytes: number = DETAIL_FILE_BUDGET_BYTES,
): Record<string, number> {
  const perFile: Record<string, number> = measureBrotliSizes(files);
  const searchFiles: Record<string, number> = Object.fromEntries(
    Object.entries(perFile).filter(([name]) => !isDetailFile(name)),
  );
  const totalBytes: number = Object.values(searchFiles).reduce(
    (sum, bytes) => sum + bytes,
    0,
  );
  if (totalBytes > budgetBytes) {
    throw new SizeBudgetError(totalBytes, budgetBytes, searchFiles);
  }
  for (const [name, bytes] of Object.entries(perFile)) {
    if (isDetailFile(name) && bytes > detailBudgetBytes) {
      throw new DetailFileSizeError(name, bytes, detailBudgetBytes);
    }
  }
  return perFile;
}
