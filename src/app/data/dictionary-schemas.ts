// zod/mini, not the classic api: the same checks for about a tenth of the download
import * as z from "zod/mini";
import type { DictionaryData } from "../../lib/schema";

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

/** every dictionary file the app fetches, and the schema its contents must match. typed against `src/lib/schema.ts`, so the two cannot drift. */
const DICTIONARY_SCHEMAS: {
  [Name in DictionaryFileName]: z.ZodMiniType<DictionaryData[Name]>;
} = {
  lemmas: z.array(lemmaSchema),
  roots: z.array(rootSchema),
  patterns: z.array(patternSchema),
  labels: z.array(z.string()),
  forms: z.record(z.string(), z.array(formCandidateSchema)),
};

/**
 * checks one file's parsed json against its schema.
 * @param fileName which dictionary file this is
 * @param json the parsed json
 * @returns the data, typed
 * @throws an error naming the file and the first problem when the shape is wrong
 */
export function parseDictionaryFile<Name extends DictionaryFileName>(
  fileName: Name,
  json: unknown,
): DictionaryData[Name] {
  const result = DICTIONARY_SCHEMAS[fileName].safeParse(json);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const where: string =
      firstIssue === undefined ? "" : ` at ${firstIssue.path.join(".")}`;
    throw new Error(
      `${fileName}.json is not in the expected shape${where}: ${firstIssue?.message ?? "unknown problem"}`,
    );
  }
  return result.data;
}
