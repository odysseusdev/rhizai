# Tasks

## 1. Line filter

- [x] 1.1 add `DUMP_LANGUAGE_CODES` and the pure line check to `pipeline/fetch.ts` (quick substring test, then the top-level `lang_code` after parsing, failing with the line number on invalid json). verify with tests in `pipeline/fetch.test.ts`: an arabic line is kept, an english entry with an arabic translation is dropped, an `arz` line is dropped while the list is `["ar"]`, and an invalid line that passes the substring test throws naming its line
- [x] 1.2 add the line-splitting transform that keeps whole lines byte for byte and counts them. verify with tests that feed lines split across chunk edges, a last line with no trailing newline, and mixed languages, and check the output and count exactly

## 2. Fetch from the raw dump

- [x] 2.1 switch `DUMP_URL` to the raw dump and build the stream as download → gunzip → filter → `.part` file inside `pipeline`, keeping the existing date check, `.part` cleanup and renames. split the stream step into a function that takes a readable, so it can be tested without the network. verify with a test that pipes a small in-memory gzip of mixed lines through it and reads back only the arabic lines
- [x] 2.2 fail before the renames when no lines were kept, leaving the old dump and sidecar in place. verify with a test that a gzip with no arabic lines throws "no entries found" and leaves an existing dump file unchanged in a temp folder
- [x] 2.3 add the kept-entry count to the saved line, and verify by running `bun run fetch` once that it prints the count and data version `2026.10.30`

## 3. Docs

- [x] 3.1 update `docs/data-refresh.md` step 1 (about 2.9 GB download, filtered to about 790 MB of arabic entries, around ten minutes) and the failure list (no entries found, a moved url and where to look for it). verify by reading it against the new fetch output

## 4. Integration check

- [x] 4.1 run `bun run build` on the freshly fetched dump and check `git status data/generated` shows no change (the byte-identical scenario)
- [x] 4.2 run `bun run format`, `bun run lint`, `bun run typecheck` and `bun run test`, all passing

## Workflow follow-up

- self-review the diff with `/code-review` and the `spec-checker` agent, then open a pr.
- archive the change once merged.
