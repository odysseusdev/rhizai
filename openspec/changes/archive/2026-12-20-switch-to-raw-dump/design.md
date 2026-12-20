# Design

## Context

`pipeline/fetch.ts` streams one url into `.cache/kaikki-arabic.jsonl.part`, writes the sidecar (`dataVersion` from `Last-Modified`, plus `sourceUrl`) to a `.part` file, then renames both into place. any failure removes the `.part` files. `pipeline/build.ts` reads the dump line by line and never looks at where it came from.

the raw dump (`https://kaikki.org/dictionary/raw-wiktextract-data.jsonl.gz`) is served as `application/octet-stream` with no `Content-Encoding`, so `fetch` hands back the gzip bytes as they are. it is 3,082,476,978 bytes (about 2.9 GB) and unzips to about 24.8 GB, around 11.1 million lines. its `Last-Modified` is `Fri, 30 Oct 2026 20:48:24 GMT`, so it maps to the same `2026.10.30` as the current data. arabic lines are written `"lang_code": "ar"`, with a space after the colon.

`lang_code` is also used inside entries: translations and descendants carry their own, so an english entry with an arabic translation contains `"lang_code": "ar"` too.

## Goals / Non-Goals

**Goals:**
- one streaming pass: download, unzip, filter, write. memory use stays flat and only the filtered file reaches the disk.
- the filtered lines are copied byte for byte, so the build sees exactly what the raw dump holds.
- adding a language later is a one-line change to the code list.

**Non-Goals:**
- resuming a download that broke part way. a failed fetch is rerun from the start.
- splitting languages into separate files. the egyptian change decides that once it knows how the build will read `arz`.

## Decisions

1. **source: the raw dump.** alternatives: keep the per-language file until it vanishes (it works today, but breaks without warning, and the issue says nothing will replace it), or run wiktextract ourselves on the wiktionary xml dump (python, hours of processing, a toolchain this repo doesn't have). the raw dump is what kaikki recommends, it was checked to give the same build output, and it's the one source that also carries `arz`.

2. **one stream pipeline (in `pipeline/fetch.ts`).** `Readable.fromWeb(response.body)` → `zlib.createGunzip()` → a line filter transform → `createWriteStream(partialPath)`, all inside `node:stream/promises` `pipeline`. `pipeline` handles backpressure and tears every stage down on an error, so the existing `.part` cleanup still covers every failure. the alternative, `node:readline` over the gunzip stream with manual writes, needs its own `drain` handling and error wiring, which `pipeline` already does.

3. **line filter (new, exported from `pipeline/fetch.ts`).** a `Transform` that splits on `\n`, keeps a partial last line between chunks, and passes each kept line through unchanged with its newline. whether to keep a line is decided by a small pure function, `isLineForLanguages(line, codes)`, tested on its own:
   - a quick substring check first (`"lang_code": "ar"` for each code), so most of the 11 million lines are never parsed.
   - lines that pass are parsed with `JSON.parse`, and the **top-level** `lang_code` must be one of the codes. this rules out english entries that only mention arabic in a translation or descendant.
   - a line that passes the substring check but isn't valid json fails the fetch with the line number, in line with the pipeline's fail-loudly rule.
   the transform counts kept lines, and fetch reads the count when the stream ends.

   `isLineForLanguages` is a placeholder name; the implementation picks a final name by the repo's naming rules.

4. **language codes as a list (new const in `pipeline/fetch.ts`).** `DUMP_LANGUAGE_CODES = ["ar"] as const`. it stays local to fetch until a second consumer exists.

5. **empty result fails.** after the stream ends, a kept count of zero throws ("no entries found for ar in <url>") before the renames, so the old dump stays. this catches a renamed field or a different file at the url.

6. **sidecar and paths.** `DUMP_PATH` and `DUMP_META_PATH` stay as they are. `sourceUrl` in the sidecar becomes the raw dump url. the sidecar isn't committed and the build reads only `dataVersion`, so nothing downstream changes. the dump date check runs before anything is written, as today.

7. **console output.** fetch already prints a start line and a saved line. the saved line adds the number of entries kept. no progress meter: it would need content-length bookkeeping for a step that runs a few times a year.

8. **no new package.** gzip, streams and the transform are all in node's standard library, which bun supports. a fetch test checks gunzip end to end on a small in-memory gzip, so a bun gap would show up there.

## Risks / Trade-offs

- [the download is 3.5 times bigger and takes minutes] → it's a few-times-a-year step. the doc says how long to expect, and a failure leaves the old dump in place to retry.
- [the raw format drifts from what the build expects] → the build already fails on malformed entries, and its summary flags big drops in roots and details. the byte-identical check in the tasks is a one-off, done before merging.
- [a false match on nested `lang_code`] → the top-level check after parsing, with a test using an english entry that has an arabic translation.
- [kaikki changes the raw url too] → the error names the url and the http status. the doc points at `https://kaikki.org/dictionary/rawdata.html` to find the new one.
- [the substring check misses a line written with different spacing] → the zero-count check catches a total miss. a partial miss would show as a drop in the build summary's lemma count, and the byte-identical check confirms the current formatting.

## Migration Plan

nothing to migrate. the next `bun run fetch` overwrites `.cache/` the usual way. rollback is reverting the commit, while kaikki still serves the old file.

## Open Questions

- the manifest's source text says "kaikki.org Arabic dictionary extract of English Wiktionary (wiktextract)". it's still roughly true (arabic entries from kaikki's extract), and changing it would change `data/generated/manifest.json`. left as is. reword it in the dialects change, when the source changes anyway.
