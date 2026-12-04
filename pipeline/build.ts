import { mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { buildManifest, resolveDataVersion } from "./emit/manifest";
import { assertWithinBudget } from "./emit/size-budget";
import { formatSummary } from "./emit/summary";
import { renderDataset, writeFiles } from "./emit/write-data";
import { extractDetails, type LemmaDetails } from "./extract/details";
import { buildFormsIndex } from "./extract/forms";
import { extractLemmasFromDump } from "./extract/lemmas";
import { inferRoots } from "./infer/run-inference";
import { CURATED_DIR, DUMP_META_PATH, DUMP_PATH, GENERATED_DIR } from "./paths";
import { assignPatterns } from "./patterns/assign";
import { loadCuratedPatterns } from "./patterns/curated";
import { attachExplicitRoots } from "./roots/explicit";
import { buildRootEntries } from "./roots/root-entries";
import { loadRootGlosses } from "./roots/root-glosses";
import { PIPELINE_VERSION } from "./version";

/** what a build needs to know */
export type BuildOptions = {
  /** the jsonl dump to read */
  dumpPath: string;
  /** the dump date as calver */
  dataVersion: string;
  /** the curated root gloss file */
  rootGlossesPath: string;
  /** the curated pattern file */
  patternsPath: string;
};

/** the files the build produced, and the text it prints */
export type BuildResult = {
  /** file name to file text, none of it written yet */
  files: Record<string, string>;
  summary: string;
};

/**
 * builds the whole dataset in memory: lemmas, roots (explicit, then inferred), patterns, forms and manifest.
 * nothing is written, so a failure at any step (a missing dump, a method under its bar, an over-budget size)
 * leaves existing output untouched.
 * @param options the inputs
 * @returns the files and the summary text
 * @throws {DumpFileError} when the dump is missing
 * @throws {DumpLineError} when a dump line is not valid json
 * @throws {DumpFormatError} when a dump line is not shaped like an entry
 * @throws {MethodBelowBarError} when an inference method is under its bar
 * @throws {SizeBudgetError} when the compressed dataset is over budget
 */
export async function buildDataset(
  options: BuildOptions,
): Promise<BuildResult> {
  const rootGlosses = await loadRootGlosses(options.rootGlossesPath);
  const curatedPatterns = await loadCuratedPatterns(options.patternsPath);

  const extracted = await extractLemmasFromDump(options.dumpPath);
  const inferred = inferRoots(attachExplicitRoots(extracted));
  const rooted = buildRootEntries(inferred.lemmas, rootGlosses);
  const patterned = assignPatterns(rooted.lemmas, curatedPatterns);
  const forms = buildFormsIndex(patterned.lemmas);
  const details: LemmaDetails[] = patterned.lemmas.map((lemma) =>
    extractDetails(lemma.entry, lemma.headword),
  );

  const files: Record<string, string> = renderDataset({
    lemmas: patterned.lemmas,
    forms,
    details,
    roots: rooted.roots,
    patterns: patterned.patterns,
    manifest: buildManifest(options.dataVersion),
  });
  const sizes: Record<string, number> = assertWithinBudget(files);

  return {
    files,
    summary: formatSummary({
      dataVersion: options.dataVersion,
      pipelineVersion: PIPELINE_VERSION,
      lemmas: patterned.lemmas,
      rootCount: rooted.roots.length,
      patternCount: patterned.patterns.length,
      formKeyCount: Object.keys(forms.index).length,
      details: {
        moreMeanings: details.filter((entry) => entry.moreMeanings.length > 0)
          .length,
        etymology: details.filter((entry) => entry.etymology !== undefined)
          .length,
        forms: details.filter((entry) => entry.forms.length > 0).length,
        verbsWithoutForms: patterned.lemmas.filter(
          (lemma, lemmaId) =>
            lemma.partOfSpeech === "verb" &&
            details[lemmaId]?.forms.length === 0,
        ).length,
      },
      scores: inferred.scores,
      patternScores: inferred.patternScores,
      unusedGlossRoots: [...rootGlosses.keys()].filter(
        (root) => !rooted.roots.some((entry) => entry.letters === root),
      ),
      sizes,
    }),
  };
}

/**
 * writes the built files into the output folder, replacing what was there.
 * they go into a sibling folder first, the old output is moved aside, and the old output is put back if the swap fails.
 * @param outDir the output folder, e.g. data/generated
 * @param files file name to file text
 */
export async function replaceOutput(
  outDir: string,
  files: Record<string, string>,
): Promise<void> {
  const nextDir = `${outDir}.next`;
  const previousDir = `${outDir}.previous`;
  await rm(nextDir, { recursive: true, force: true });
  await rm(previousDir, { recursive: true, force: true });
  let movedAside = false;
  try {
    await writeFiles(nextDir, files);
    await mkdir(join(outDir, ".."), { recursive: true });
    // the old output is moved aside, not deleted, until the new one is in place
    try {
      await rename(outDir, previousDir);
      movedAside = true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
    await rename(nextDir, outDir);
    await rm(previousDir, { recursive: true, force: true });
  } catch (error) {
    await rm(nextDir, { recursive: true, force: true });
    if (movedAside) {
      await rm(outDir, { recursive: true, force: true });
      await rename(previousDir, outDir);
    }
    throw error;
  }
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      options: {
        dump: { type: "string", default: DUMP_PATH },
        out: { type: "string", default: GENERATED_DIR },
        "data-version": { type: "string" },
      },
    });
    const dataVersion: string = await resolveDataVersion(
      values["data-version"],
      DUMP_META_PATH,
    );
    const result: BuildResult = await buildDataset({
      dumpPath: values.dump,
      dataVersion,
      rootGlossesPath: join(CURATED_DIR, "root-glosses.json"),
      patternsPath: join(CURATED_DIR, "patterns.json"),
    });
    await replaceOutput(values.out, result.files);
    console.log(result.summary);
  } catch (error) {
    console.error(
      `build failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}
