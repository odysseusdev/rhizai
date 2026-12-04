import { readFile } from "node:fs/promises";
import { toLetters } from "./letters";
import { TEMPLATES } from "./templates";

/** the verb form tags a curated pattern may name, forms I to X */
const VERB_FORM_TAGS: ReadonlySet<string> = new Set([
  "form-i",
  "form-ii",
  "form-iii",
  "form-iv",
  "form-v",
  "form-vi",
  "form-vii",
  "form-viii",
  "form-ix",
  "form-x",
]);

/** what makes a word match a curated pattern: a noun template, or a verb form */
export type CuratedMatch =
  | { kind: "noun"; templateId: string }
  | { kind: "verb"; formTag: string };

/** one hand-written pattern in data/curated/patterns.json */
export type CuratedPattern = {
  /** the pattern as shown, vocalised, e.g. فَاعِل */
  template: string;
  /** what it means, in plain english */
  meaning: string;
  match: CuratedMatch;
};

/** raised when the curated pattern file is not valid, with every problem listed */
export class CuratedPatternError extends Error {
  /** @param problems one message per problem found */
  constructor(readonly problems: string[]) {
    super(`patterns.json is not valid:\n- ${problems.join("\n- ")}`);
    this.name = "CuratedPatternError";
  }
}

/**
 * checks the curated pattern list.
 * rules: a list of entries with a template, a meaning, and exactly one of `nounTemplate` (an id from the matcher's
 * template table) or `verbForm` (form-i to form-x). no duplicate templates, no empty meaning.
 * @param value the parsed json
 * @returns the patterns in file order
 * @throws {CuratedPatternError} listing every problem, not just the first
 */
export function validateCuratedPatterns(value: unknown): CuratedPattern[] {
  if (!Array.isArray(value)) {
    throw new CuratedPatternError(["the file must be a list of entries"]);
  }
  const knownTemplateIds: ReadonlySet<string> = new Set(
    TEMPLATES.map((template) => template.id),
  );
  /**
   * @param text a template or its vocalised display
   * @returns its letters and doubling, hamza on alef folded, so the two spellings can be compared
   */
  const skeletonOf = (text: string): string =>
    toLetters(text)
      .map(
        (letter) =>
          letter.character.replace(/[أإآٱ]/, "ا") + (letter.doubled ? "ّ" : ""),
      )
      .join("");
  const problems: string[] = [];
  const seen: Set<string> = new Set();
  const patterns: CuratedPattern[] = [];
  value.forEach((item: unknown, position: number) => {
    const where = `entry ${position + 1}`;
    const record: Record<string, unknown> | null =
      typeof item === "object" && item !== null
        ? // as: narrowed to a non-null object just above, and every field is checked below
          (item as Record<string, unknown>)
        : null;
    if (
      record === null ||
      typeof record.template !== "string" ||
      typeof record.meaning !== "string"
    ) {
      problems.push(`${where}: needs a string template and a string meaning`);
      return;
    }
    const before: number = problems.length;
    if (record.template.trim() === "") {
      problems.push(`${where}: template is empty`);
    } else if (seen.has(record.template)) {
      problems.push(`${where}: duplicate template "${record.template}"`);
    }
    if (record.meaning.trim() === "") {
      problems.push(`${where}: meaning for "${record.template}" is empty`);
    }
    const noun: unknown = record.nounTemplate;
    const verb: unknown = record.verbForm;
    let match: CuratedMatch | null = null;
    if ((noun === undefined) === (verb === undefined)) {
      problems.push(
        `${where}: "${record.template}" needs exactly one of nounTemplate or verbForm`,
      );
    } else if (typeof noun === "string") {
      if (!knownTemplateIds.has(noun)) {
        problems.push(
          `${where}: nounTemplate "${noun}" is not in the matcher's template table`,
        );
      } else if (skeletonOf(record.template) !== skeletonOf(noun)) {
        problems.push(
          `${where}: template "${record.template}" is not the vocalised form of nounTemplate "${noun}"`,
        );
      } else {
        match = { kind: "noun", templateId: noun };
      }
    } else if (typeof verb === "string" && VERB_FORM_TAGS.has(verb)) {
      match = { kind: "verb", formTag: verb };
    } else {
      problems.push(
        `${where}: "${record.template}" has an invalid nounTemplate or verbForm`,
      );
    }
    if (problems.length === before && match !== null) {
      seen.add(record.template);
      patterns.push({
        template: record.template,
        meaning: record.meaning.trim(),
        match,
      });
    }
  });
  if (problems.length > 0) {
    throw new CuratedPatternError(problems);
  }
  return patterns;
}

/**
 * reads and validates the curated pattern file.
 * @param filePath path to patterns.json
 * @returns the patterns in file order
 * @throws {CuratedPatternError} when the file is not valid
 */
export async function loadCuratedPatterns(
  filePath: string,
): Promise<CuratedPattern[]> {
  const text: string = await readFile(filePath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new CuratedPatternError([
      `${filePath} is not valid json: ${error instanceof Error ? error.message : String(error)}`,
    ]);
  }
  return validateCuratedPatterns(parsed);
}
