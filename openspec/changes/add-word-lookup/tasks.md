# Tasks

branch `feat/add-word-lookup`. each group is one commit (scope `app` unless noted) and works on its own. i propose each commit message and wait for your approval before committing. every group lands its own tests and doc updates. generated shadcn files don't count against the ~400 line guide.

## 1. Data loading

- [x] 1.1 Install `@tanstack/react-query`, `zod` and `msw` (dev) with bun, and add shadcn `tabs` and `skeleton`. verify `bun.lock` is updated, nothing outside the design table was added, and the shadcn cli added no other npm package. record the built size of the two browser packages in design.md.
- [x] 1.2 Add `src/app/data/dictionary-schemas.ts` (zod schemas matching `src/lib/schema.ts`) and `dictionary-files.ts` (the `?url` imports). verify a test loads the real files in `data/generated/` and they pass the schemas, and that a malformed fixture for each file fails with a useful message.
- [x] 1.3 Add the query hooks and `useDictionary()` (`loading`, `error`, `ready`, `retry`), wrapped in a `QueryClientProvider` in `app.tsx`, with fetching started on first pill focus or first character and on entry routes. verify component tests with MSW for: first fetch, reuse without a second fetch, network failure then retry, malformed file treated as a load failure.
- [x] 1.4 Add `<LoadState>` (loading message, error message with "Try again") using the approved copy. verify tests for both states, the retry button's accessible name, and that no raw error text is rendered.
- [x] 1.5 Build the app and check `dist/` holds hashed copies of the data files, not inlined data urls (set `assetsInlineLimit` for json if `labels.json` or `patterns.json` got inlined). measure fetch, parse and validation time for all files (in bun on a desktop, scaled by 4x for a phone, since the cpu could not be throttled without a browser run), record it in design.md, and apply the zod fallback from the risks if `forms.json` validation is over budget. verify the numbers are recorded and the budget (decided here, with the numbers in hand) is met.
- [x] 1.6 Update `AGENTS.md` (TanStack Query, zod and MSW are now installed, structure gets `src/app/data/`). verify the text matches what is in `package.json`.

## 2. Search engine

- [x] 2.1 Add `src/lib/search/fold-latin.ts` and `latin-root-letters.ts` with tests: case and accent folding (`kātib` and `katib`), and root letters to Latin (`ك ت ب` to `k-t-b`, including hamza and ayn). verify the tests pass in the node project.
- [x] 2.2 Add `build-search-index.ts` (gloss word and folded transliteration to lemma ids, root-gloss words to root ids). verify tests on a small fixture, and that building from the real files finishes within the budget set in 1.5.
- [x] 2.3 Add `search-dictionary.ts` and `rank-results.ts`: Arabic path (exact, prefix by binary search over sorted form keys), English path (all words must match, last word as prefix), roots, patterns, patterns from words, ordering and caps. verify tests for each scenario in the `dictionary-search` spec on a fixture, including a one-letter query hitting the caps.
- [x] 2.4 Confirm the real `forms.json` keys are in code-unit order (a test, and sort once at load if not). add the base-word function for a root (fewest-letter verb, else first member). verify a test against the real files for `كاتبون`, `كتب` (words `كَتَبَ` and `كُتُب`, root `ك ت ب`), `كَاتِب` with harakat, `katib`, `writer`, `to write`, and the base word of `ك ت ب` being `كَتَبَ`. measure search time per query with the real index and record it in design.md.

## 3. Search results

- [x] 3.1 Add the `/search` route, make the pill's text the `q` in the url (push once, then replace), and use it in both the landing pill and the bottom bar. verify component tests: typing updates the url without extra history entries, reload keeps the text, back returns to the results.
- [x] 3.2 Add `<ResultRow>` and the results view: count line, grouped lists with headings, row content, the form label on rows reached through an inflected form, "in these results" patterns, no-matches message, loading and error through `<LoadState>`, and the aria-live count. verify component tests for each scenario in `dictionary-search`, including a group with nothing in it.
- [x] 3.3 Add the wide three-column results with a muted empty column. verify a component test for the column layout and an empty column keeping its place.
- [x] 3.4 Landing to results: type on landing, open `/search` with the text and focus kept (navigation state). make the landing placeholder fit at 320px. verify a component test for focus and text carrying across, and a playwright check at 320px that the placeholder is not clipped (written in `e2e/search.spec.ts`, run by ci, not yet run locally).
- [x] 3.5 Update the `Frame` empty-pane sample so the reading-mode arabic is still seen somewhere now that `/search` with no text renders the frame empty. verify the empty main pane shows the empty state and the sample, and the sample still follows the reading mode.

## 4. Word view

- [x] 4.1 Add the `/word/:id` route, `<WordView>`, `<EntryHeader>` and `<SourceLine>`, and `<EntryNotFound>` for unknown or invalid ids, with the page title. verify component tests: header with and without a transliteration, several glosses, unknown id, an id that is not a number, source link with and without a page title.
- [x] 4.2 Add `<FormulaLine>` and the root and pattern pill links. verify tests for formula shown only when both parts are known, a root with no gloss, a word with no root, and a word with no pattern, using real examples from the data (13,818 lemmas have no root, so these are common).
- [x] 4.3 Add `<SearchedFormCallout>` using `q` and the forms index. verify tests for a labelled form, an unlabelled form, searching the word itself, and opening with no `q`.
- [x] 4.4 Make results link to `/word/:id?q=`. verify a component test that opening a result after searching `كاتبون` shows the word with its callout.

## 5. Root and pattern views

- [x] 5.1 Add the `/root/:id` route and `<RootView>`: header with Latin letters and the gloss pill (none when absent), member rows with pattern, "Show all" past 10, current-word highlight, source link. verify tests for a root with and without a gloss, few and many members, a member with no pattern, and a highlight that is not colour alone.
- [x] 5.2 Add the `/pattern/:id` route and `<PatternView>`: header, example rows with roots, the "written for rhizai" note. verify tests for examples listed, a current word that is and is not an example, and unknown pattern id.
- [x] 5.3 Link roots and patterns from results, word pills and rows. verify a component test that each link opens the right view.

## 6. Navigation on narrow and wide

- [x] 6.1 Add `<ViewStrip>` (shadcn tabs), with only the segments that apply and the selected state from the route. verify tests for all three segments, no pattern segment when there is no pattern, and choosing a segment navigating.
- [x] 6.2 Add `use-is-wide.ts` and make the `/root/:id` and `/pattern/:id` routes put the base word or first example on the left and the matching tab on the right on wide. verify tests for the hook (including reacting to a change) and for each route on both widths.
- [x] 6.3 Add `<WideTabs>`: root and pattern tabs, only those that apply, `?tab=` kept when a word is picked from a list, the shell's empty state when there is neither. verify tests for picking a word keeping the tab and highlight, and a word with neither root nor pattern.
- [x] 6.4 Resizing across the breakpoint keeps the entry, the search text and the loaded data. verify a component test that widens and narrows with a root view open and with a word and tab open.

## 7. Whole-app checks and docs

- [ ] 7.1 (written in `e2e/lookup.spec.ts`, not yet run: see design "Checked at the end") Add playwright journeys against the built app: landing to results to word to root on narrow and wide, reload on an entry url, back through a search, keyboard-only use, an unknown entry url. verify `bun run e2e` passes.
- [ ] 7.2 (axe and 320px checks written in `e2e/lookup.spec.ts` and not yet run, the contrast test is done and passes) Add axe checks on results, word and root views in both themes, a 320px check for no sideways scroll on each, and a computed contrast test for the input and card borders (wcag 1.4.11, the gap the shell change noted). verify they pass, and fix anything they find.
- [ ] 7.3 Check the bottom bar and the first search on a real phone with the on-screen keyboard: focus carrying from landing, results sitting above the bar, keyboard staying open. if the keyboard closes on the landing switch, do the shared-layout fallback from design decision 7. verify and write down what was tried and on what device in design.md.
- [x] 7.4 Put the measured numbers (load, parse, search) and the ui copy into design.md (the copy still needs Jimmy's approval), update the "notes for" and follow-up lists, and update `docs/data-refresh.md` if the id-stability risk affects how a refresh is announced. verify `openspec validate add-word-lookup --strict` passes.
- [ ] 7.5 Run lint, typecheck, unit tests, the app build and e2e, as ci does. verify all pass.

## Workflow follow-up

- run the `spec-checker` agent on the finished change before archiving.
- archive with `/openspec-archive-change` once the pr is merged, and sync the specs.
