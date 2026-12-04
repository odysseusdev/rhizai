import type { ExtractedLemma } from "../extract/lemmas";
import type { PatternScore } from "../infer/noun-patterns";
import { formatPercent, type MethodScore } from "../infer/score";
import {
  DETAIL_FILE_BUDGET_BYTES,
  formatMegabytes,
  isDetailFile,
  SIZE_BUDGET_BYTES,
} from "./size-budget";

/** what the build summary prints */
export type SummaryInput = {
  dataVersion: string;
  pipelineVersion: string;
  lemmas: readonly ExtractedLemma[];
  rootCount: number;
  patternCount: number;
  formKeyCount: number;
  /** how many words have each kind of detail, and how many verbs have no forms (worth a look if it jumps) */
  details: {
    moreMeanings: number;
    etymology: number;
    forms: number;
    verbsWithoutForms: number;
  };
  scores: readonly MethodScore[];
  patternScores: readonly PatternScore[];
  /** curated root glosses whose root no lemma has, which means a typo or a root that is gone */
  unusedGlossRoots: readonly string[];
  /** compressed bytes per file */
  sizes: Readonly<Record<string, number>>;
};

/**
 * @param text the text to pad
 * @param width the width to pad to
 * @returns the text padded on the right
 */
function padRight(text: string, width: number): string {
  return text.padEnd(width);
}

/**
 * @param text the text to pad
 * @param width the width to pad to
 * @returns the text padded on the left
 */
function padLeft(text: string, width: number): string {
  return text.padStart(width);
}

/**
 * counts lemmas by where their root came from.
 * @param lemmas the lemmas
 * @param methodNames the inference methods in the order they ran
 * @returns the source and its count, explicit first, then each method, then lemmas with no root
 */
export function countByRootSource(
  lemmas: readonly ExtractedLemma[],
  methodNames: readonly string[],
): [string, number][] {
  const counts: Map<string, number> = new Map();
  for (const lemma of lemmas) {
    const source: string = lemma.rootSource ?? "none";
    counts.set(source, (counts.get(source) ?? 0) + 1);
  }
  return ["explicit", ...methodNames, "none"].map((source) => [
    source,
    counts.get(source) ?? 0,
  ]);
}

/**
 * writes the text the build prints: how many lemmas have each kind of root, how each method scored,
 * which noun patterns are on, and the compressed size against the budget.
 * @param input the numbers to report
 * @returns the summary text
 */
export function formatSummary(input: SummaryInput): string {
  const lines: string[] = [
    `data ${input.dataVersion}, pipeline ${input.pipelineVersion}`,
    `${input.lemmas.length} lemmas, ${input.rootCount} roots, ${input.patternCount} patterns, ${input.formKeyCount} form keys`,
    "",
    "lemmas by root source",
  ];
  for (const [source, count] of countByRootSource(
    input.lemmas,
    input.scores.map((score) => score.name),
  )) {
    lines.push(
      `  ${padRight(source === "none" ? "no root known" : source, 18)}${padLeft(String(count), 7)}`,
    );
  }

  lines.push("", "method scores against explicit roots (leave-one-out)");
  lines.push(
    `  ${padRight("method", 18)}${padLeft("bar", 7)}${padLeft("score", 8)}${padLeft("correct", 9)}${padLeft("answered", 10)}`,
  );
  for (const score of input.scores) {
    lines.push(
      `  ${padRight(score.name, 18)}${padLeft(formatPercent(score.bar), 7)}${padLeft(formatPercent(score.precision), 8)}${padLeft(String(score.correct), 9)}${padLeft(String(score.answered), 10)}`,
    );
  }

  const enabled: PatternScore[] = input.patternScores.filter(
    (score) => score.enabled,
  );
  lines.push(
    "",
    `noun patterns enabled: ${enabled.length} of ${input.patternScores.length}`,
  );
  const off: PatternScore[] = input.patternScores.filter(
    (score) => !score.enabled,
  );
  if (off.length > 0) {
    lines.push(
      `  off: ${off.map((score) => `${score.id} (${score.checkable} examples, ${formatPercent(score.precision)})`).join(", ")}`,
    );
  }

  if (input.unusedGlossRoots.length > 0) {
    lines.push(
      "",
      `curated root glosses with no root in the data (check for typos): ${input.unusedGlossRoots.join(", ")}`,
    );
  }

  lines.push(
    "",
    "word details",
    `  more meanings     ${input.details.moreMeanings} words`,
    `  etymology         ${input.details.etymology} words`,
    `  forms             ${input.details.forms} words (${input.details.verbsWithoutForms} verbs have none)`,
  );

  const searchSizes = Object.entries(input.sizes).filter(
    ([name]) => !isDetailFile(name),
  );
  const detailSizes = Object.entries(input.sizes).filter(([name]) =>
    isDetailFile(name),
  );
  const total: number = searchSizes.reduce((sum, [, bytes]) => sum + bytes, 0);
  lines.push("", "size after brotli");
  for (const [name, bytes] of searchSizes) {
    lines.push(
      `  ${padRight(name, 18)}${padLeft(`${formatMegabytes(bytes)} MB`, 10)}`,
    );
  }
  lines.push(
    `  ${padRight("search total", 18)}${padLeft(`${formatMegabytes(total)} MB`, 10)}  (budget ${formatMegabytes(SIZE_BUDGET_BYTES)} MB)`,
  );
  for (const [name, bytes] of detailSizes) {
    lines.push(
      `  ${padRight(name, 18)}${padLeft(`${formatMegabytes(bytes)} MB`, 10)}  (limit ${formatMegabytes(DETAIL_FILE_BUDGET_BYTES)} MB)`,
    );
  }
  return `${lines.join("\n")}\n`;
}
