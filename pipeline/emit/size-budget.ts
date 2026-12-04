import { brotliCompressSync, constants } from "node:zlib";

/** the compressed dataset must stay under this many bytes (3 MB, counted in thousands, not 1024s) */
export const SIZE_BUDGET_BYTES: number = 3_000_000;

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
 * fails when the files, compressed, add up to more than the budget.
 * @param files file name to file text
 * @param budgetBytes the limit, 3 MB unless a test sets a smaller one
 * @returns compressed bytes per file, when within budget
 * @throws {SizeBudgetError} when over budget, naming the size
 */
export function assertWithinBudget(
  files: Readonly<Record<string, string>>,
  budgetBytes: number = SIZE_BUDGET_BYTES,
): Record<string, number> {
  const perFile: Record<string, number> = measureBrotliSizes(files);
  const totalBytes: number = Object.values(perFile).reduce(
    (sum, bytes) => sum + bytes,
    0,
  );
  if (totalBytes > budgetBytes) {
    throw new SizeBudgetError(totalBytes, budgetBytes, perFile);
  }
  return perFile;
}
