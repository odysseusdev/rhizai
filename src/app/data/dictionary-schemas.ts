// zod/mini, not the classic api: the same checks for about a tenth of the download
import * as z from "zod/mini";
import {
  DETAIL_FILES,
  type DetailData,
  type DictionaryData,
} from "../../lib/schema";

/** lemmas.json entry, matching `Lemma` in `src/lib/schema.ts` */
const lemmaSchema = z.object({
  headword: z.string(),
  partOfSpeech: z.string(),
  glosses: z.array(z.string()),
  transliteration: z.optional(z.string()),
  rootId: z.optional(z.int().check(z.nonnegative())),
  rootSource: z.optional(z.string()),
  patternId: z.optional(z.int().check(z.nonnegative())),
  pageTitle: z.optional(z.string()),
  detailFlags: z.optional(z.int().check(z.nonnegative())),
});

/** roots.json entry, matching `Root` */
const rootSchema = z.object({
  letters: z.string(),
  memberIds: z.array(z.int().check(z.nonnegative())),
  gloss: z.optional(z.string()),
});

/** patterns.json entry, matching `Pattern` */
const patternSchema = z.object({
  template: z.string(),
  meaning: z.string(),
  exampleIds: z.array(z.int().check(z.nonnegative())),
});

/** one forms candidate: a lemma id and an optional label id */
const formCandidateSchema = z.tuple([
  z.int().check(z.nonnegative()),
  z.optional(z.int().check(z.nonnegative())),
]);

export type DictionaryFileName = keyof DictionaryData;
export type DetailFileName = keyof DetailData;
/** any file the app fetches: the five search files and the three detail files */
export type DataFileName = DictionaryFileName | DetailFileName;
/** every file's contents, by name */
export type DataFiles = DictionaryData & DetailData;

/** every file the app fetches, and the schema its contents must match. typed against `src/lib/schema.ts`, so the two cannot drift. */
const FILE_SCHEMAS: {
  [Name in DataFileName]: z.ZodMiniType<DataFiles[Name]>;
} = {
  lemmas: z.array(lemmaSchema),
  roots: z.array(rootSchema),
  patterns: z.array(patternSchema),
  labels: z.array(z.string()),
  forms: z.record(z.string(), z.array(formCandidateSchema)),
  // the detail files are keyed by lemma id as a string
  moreMeanings: z.record(z.string(), z.array(z.string())),
  etymology: z.record(z.string(), z.string()),
  wordForms: z.record(z.string(), z.array(z.tuple([z.string(), z.string()]))),
};

/** the name each file is served under, used in error messages */
export const SERVED_FILE_NAMES: Record<DataFileName, string> = {
  lemmas: "lemmas.json",
  roots: "roots.json",
  patterns: "patterns.json",
  labels: "labels.json",
  forms: "forms.json",
  ...DETAIL_FILES,
};

/**
 * checks one file's parsed json against its schema.
 * @param fileName which file this is
 * @param json the parsed json
 * @returns the data, typed
 * @throws an error naming the file and the first problem when the shape is wrong
 */
export function parseDataFile<Name extends DataFileName>(
  fileName: Name,
  json: unknown,
): DataFiles[Name] {
  const result = FILE_SCHEMAS[fileName].safeParse(json);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const where: string =
      firstIssue === undefined ? "" : ` at ${firstIssue.path.join(".")}`;
    throw new Error(
      `${SERVED_FILE_NAMES[fileName]} is not in the expected shape${where}: ${firstIssue?.message ?? "unknown problem"}`,
    );
  }
  return result.data;
}
