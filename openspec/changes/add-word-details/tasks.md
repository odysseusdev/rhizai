# Tasks

branch `feat/add-word-details`, cut from `feat/add-word-lookup` (not yet merged), so rebase onto `main` after that merges. each group is one commit and works on its own, with its tests and doc updates. i propose each commit message and wait for your approval before committing, unless you've said to carry on.

## 1. Data

- [x] 1.1 Extend the pipeline: add `etymologyText` to `SourceEntry`, and add `pipeline/extract/details.ts` for extra meanings, etymology and the trimmed forms (design decision 4), with the tag rules and the meanings cap set from the real data. verify unit tests on the fixture dump for each case in the design's testing list, and that real verbs and nouns come out with forms.
- [x] 1.2 Emit the three files and the lemma flag: `SCHEMA_VERSION` to 2, `detailFlags` and its constants in `src/lib/schema.ts`, the writers (one key per line, numeric order), the manifest, and the split size budget (3 MB for the search files, 600 KB per detail file). verify tests for the writers, both budget limits passing and failing, and a rerun giving identical bytes.
- [x] 1.3 Regenerate `data/generated/` from the real dump and record the sizes in design.md, including how much `lemmas.json` grew. verify `bun run build` passes with the budgets, the other files differ only as the schema bump requires, and the build summary lists how many words have each kind of detail and how many verbs ended up with no forms. update `docs/data-refresh.md` for the new files and limits.

## 2. App data

- [x] 2.1 Add the zod schemas for the three files, the `?url` imports, and one lazy query per file (enabled on demand, retry off, kept for the visit), plus the manifest schema check for version 2. verify tests for each schema (good and malformed), a test against the real files, and component tests with MSW that nothing is requested until a row is enabled, and a failed file retries alone.

## 3. Word view rows

- [x] 3.1 Add shadcn `collapsible` and `<DetailRow>` (button, `aria-expanded`, `aria-controls`, chevron, 44px, 200ms height, reduced motion, content only when open). verify tests for open and close by click, Enter and Space, `aria-expanded`, content absent when closed, and the reduced-motion case.
- [x] 3.2 Add the More meanings and Etymology rows with the per-row loading and error states (`Try again`), using the flag so rows show without fetching. verify tests for rows present or absent by flag, one request per opened row only, loading, failure then retry, reuse on a second word, and etymology markup shown literally.
- [x] 3.3 Add the Forms row: the name by part of speech, the list with labels through `<Arabic>`, and the searched-form marker. verify tests for the three names, labels shown, reading mode without vowels, the marker present when the search was a form and not by colour alone, and a word whose forms list is empty.
- [x] 3.4 Place the rows in the word view (key on the lemma id so they reset), and on the wide left pane. verify tests that rows start closed, reset when another word opens, and keep the 24px block rhythm, and that a word with no details shows no rows and no gap.

## 4. Whole-app checks and docs

- [x] 4.1 Add playwright checks: open and close a row with the keyboard, axe on the word view with rows open in both themes, and 320px with no sideways scroll. verify they pass in CI.
- [ ] 4.2 Put the measured sizes and the approved copy into design.md, update the dictionary-data spec through archive, and update AGENTS.md if anything it says is now out of date. verify `openspec validate add-word-details --strict` passes.
- [ ] 4.3 Run lint, typecheck, unit tests, the app build and e2e, as CI does. verify all pass.

## Workflow follow-up

- run the `spec-checker` agent on the finished change before archiving.
- archive with `/openspec-archive-change` once the pr is merged, and sync the specs.
