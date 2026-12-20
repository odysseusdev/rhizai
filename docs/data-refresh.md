# data refresh

how to rebuild the dictionary data from a new wiktionary dump. the dump is never committed, only the output in `data/generated/`.

## when to do it

when you want newer wiktionary data, or after changing a pipeline rule or a curated file (`data/curated/root-glosses.json`, `data/curated/patterns.json`).

## steps

1. fetch the dump. this downloads kaikki's raw dump of all of english wiktionary (`raw-wiktextract-data.jsonl.gz`, about 2.9 GB), unzips it as it streams, and keeps only the arabic entries (`lang_code` `ar`). the result, about 790 MB, lands in `.cache/` (gitignored), with a small sidecar holding the dump date. nothing else is written to disk. it takes around ten minutes, mostly the download. it prints how many entries it kept, about 233,000 at the 2026-10-30 dump.

   ```
   bun run fetch
   ```

2. build.

   ```
   bun run build
   ```

   it reads the dump, works out roots and patterns, extracts each word's extra meanings, etymology and forms, checks every inference method against the roots wiktionary states, checks the sizes, and replaces `data/generated/`. nothing is written if any check fails. pass `--data-version 2026.10.30` to override the date from the sidecar, `--dump <path>` to read another file, or `--out <folder>` to write somewhere else.

3. read the summary it prints.

   - **lemmas by root source**: how many words have an explicit root, a root from each method, or no root known. a big drop in explicit or a big jump in no root means the dump format probably changed.
   - **method scores**: each method against its bar (95%). the build fails and names the method if one is under.
   - **noun patterns enabled**: patterns need 90% and at least 8 examples to be used. a pattern that falls off the list is worth a look.
   - **word details**: how many words have extra meanings, an etymology and forms, and how many verbs have no forms. a big drop means the dump's tags changed, and a jump in verbs with no forms means the principal part rules in `pipeline/extract/details.ts` no longer match.
   - **size after brotli**: the files the search loads must total under 3 MB, and each detail file (`more-meanings.json`, `etymology.json`, `word-forms.json`, which load only when a row is opened) under 600 KB. the build fails if either is over.

4. run the checks, then look at the diff.

   ```
   bun run lint && bun run typecheck && bun run test
   git diff --stat data/generated
   ```

   `data/generated/` is marked as generated, so github collapses it. the manifest's `dataVersion` should be the new dump date.

5. bump `PIPELINE_VERSION` in `pipeline/version.ts` if a rule changed (not for a plain data refresh), commit the data, and open a pr.

## if the build fails

- **fetch fails part way**: the old dump and sidecar are left as they were. run it again, it starts from the beginning.
- **fetch finds no entries**: the url now serves something else, or the dump's `lang_code` field changed. check the download links on `https://kaikki.org/dictionary/rawdata.html` and update `DUMP_URL` in `pipeline/fetch.ts`. the same page is where to look if the download itself fails with an http error.
- **dump missing or not valid json**: the error names the file or the line. fetch again.
- **a method is under its bar**: the error names it and its score. do not lower the bar. find out why it dropped, usually a change in the dump or a rule.
- **over the size budget**: the error shows the size per file, and a detail file over its limit is named. see the fallback in the design notes (shorter keys on disk, fewer form labels).
- **no data version**: run `bun run fetch`, or pass `--data-version`.

## links to words, roots and patterns

the app's addresses use a word, root or pattern's position in the generated files (`/word/22867`). a refresh can move things around, so a link someone saved or shared before a refresh can open a different entry afterwards, or the not-found message. there is nothing to do about it in a refresh, but it is worth saying in the pr when a lot of entries move. stable ids would need a schema change.

## two runs must match

the same dump and pipeline version give identical files. after a build, run it again and `git status` should show no further change.
