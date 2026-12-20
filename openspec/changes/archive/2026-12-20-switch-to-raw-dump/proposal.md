# Proposal

## Why

`bun run fetch` downloads kaikki's arabic file (`kaikki.org-dictionary-Arabic.jsonl`). kaikki now marks that file "DEPRECATED, will be removed in the near future" ([wiktextract#1178](https://github.com/tatuylonen/wiktextract/issues/1178), open since may 2025, no date given). the per-language files "will not be replaced by anything else". once it goes, a data refresh can't start, and the dialects item on the roadmap has nowhere to get its data from either.

the recommended source is kaikki's raw dump of the whole of english wiktionary, filtered by language. we checked it against the current dump (the 2026-10-30 extract): the 233,417 arabic lines in the raw dump match the current file on every field the pipeline reads, and a build from them gives output byte-identical to `data/generated/`.

## What Changes

- `bun run fetch` downloads the raw dump (`raw-wiktextract-data.jsonl.gz`, about 2.9 GB compressed), unzips it as it streams, and keeps only the arabic lines (`lang_code` `ar`). nothing but the filtered file is written to disk.
- the result lands where it does today (`.cache/kaikki-arabic.jsonl` and its sidecar), so `bun run build` and everything after it are unchanged.
- the data version still comes from the download's `Last-Modified` date. for the current raw dump that is 2026-10-30, the same as today.
- a failed or interrupted fetch still leaves any existing dump and sidecar as they were. a download that holds no arabic lines fails with a clear message instead of writing an empty dump.
- the language filter is a list of codes, so a later change can add egyptian (`arz`) to the same pass.
- `docs/data-refresh.md` describes the new download (its size, the time it takes, what it keeps).

non-goals:
- no egyptian or other dialect data. that is the next change.
- no change to the build, the generated files, the schema or the manifest. the manifest's source text stays as it is (see design, open questions).
- no app change and no change to attributions (the data still comes from wiktextract via kaikki, under the same licence).
- no new package. unzipping uses `node:zlib`.

UX states and accessibility: none. this is build-time tooling, and no app screen, text or state changes.

## Capabilities

### New Capabilities

none.

### Modified Capabilities

- `dictionary-data`: a new "Dump fetch" requirement covers where the dump comes from, the language filter, the data version, and failing without leaving partial files. the spec has no fetch requirement today.

## Impact

- pipeline: `pipeline/fetch.ts` (download url, gunzip, line filter, empty-result check). `pipeline/paths.ts` keeps its paths.
- tests: `pipeline/fetch.test.ts` gains tests for the line filter and the empty-result check. the calver tests stay.
- docs: `docs/data-refresh.md`.
- data: none. the next refresh from the raw dump should give the same `data/generated/` for the same extract date.
- cost of a refresh: the download grows from about 828 MB to about 2.9 GB, and filtering takes a few minutes. disk use stays about the same (around 790 MB filtered).
