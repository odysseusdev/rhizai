import { join } from "node:path";

/** repo root, one level above pipeline/ */
export const REPO_ROOT: string = join(import.meta.dirname, "..");

/** where the downloaded dump and its sidecar live (gitignored) */
export const CACHE_DIR: string = join(REPO_ROOT, ".cache");

/** the downloaded kaikki dump */
export const DUMP_PATH: string = join(CACHE_DIR, "kaikki-arabic.jsonl");

/** sidecar next to the dump holding its date, written by fetch and read by build */
export const DUMP_META_PATH: string = join(
  CACHE_DIR,
  "kaikki-arabic.meta.json",
);

/** hand-written inputs: root glosses and patterns */
export const CURATED_DIR: string = join(REPO_ROOT, "data", "curated");

/** where the build writes its committed output */
export const GENERATED_DIR: string = join(REPO_ROOT, "data", "generated");
