# Tasks

## 1. Filtered search (pure code)

- [x] 1.1 Add `src/lib/search/result-filter.ts` with the `ResultFilter` type, the values in chip order and `parseResultFilter`, with a `result-filter.test.ts` covering each value, `null` and an unknown string. verify with `bun run test`.
- [x] 1.2 Make `SEARCH_LIMITS` the hard limit (200 each) so the search keeps every group up to it, with no filter argument, and take patterns from the best 30 words. the screen decides how many rows to list. update the existing cap test and add cases to `search-dictionary.test.ts` for keeping every word and root up to the limit, stopping at the limit while still counting everything found, and patterns from the best words. verify with `bun run test`.

## 2. Filter in the url, driving the results

- [x] 2.1 Extend `searchPath` with an optional filter and add `useResultFilter` next to `use-search-text.ts` (push on set, `all` leaves the param off, unknown values read as All). verify with a hook test that typing drops the filter and a bad value reads as All.
- [x] 2.2 Read the filter in `SearchResultsScreen`, pass it to `searchDictionary` and `ResultsView`, and make `ResultsView` show only the picked group in a readable single column, including a picked empty group with its own empty text. verify in `search-results.test.tsx` by opening `/search?q=...&filter=roots` and checking only roots show, plus the unknown value, reload and empty-group scenarios.
- [x] 2.3 Check `use-directed-navigate.ts` and `slide-transition.tsx` so a filter change does not slide the view, and the scroll position behaves. verify with a route test that picking a filter adds one history entry and back returns to the previous filter.

## 3. Chips

- [x] 3.1 Add `result-filter-chips.tsx` (single-select toggle group, counts, disabled when empty, 44px, own horizontal scroll, `Filter results` name) and render it above the results in `ResultsView`, hidden when nothing matched. verify with component tests by role: selected state, disabled chip, keyboard Enter and Space, focus kept on the chip.
- [x] 3.2 Add the "Showing N of M" line under a cut list (a picked group, and each column of All on wide screens), and the `aria-live` line for what is listed now. verify in a test that picking Patterns updates it and that the existing `role="status"` count line is unchanged.
- [x] 3.3 Add Show more under a picked list, and under each column of All on wide screens (10 a press, hidden below the `md` breakpoint): reveals 25 per press in a picked list and 10 per press in a column of All (the last press shows what is left), keeps focus on the button, resets on a new search or chip, goes at the end of the list, and is replaced by the narrow-your-search note at the hard limit. verify in component tests by role, including the reset and the 200 limit.
- [x] 3.4 Add an e2e check in `e2e/`: search `write` (5 words), pick Words (25 rows), press Show more, reload and keep the filter (back at 25 rows), check a wide column of All has its own Show more and a phone does not, type and land on All. add an axe pass for the chips in both themes and a 320px check for no sideways scroll. verify with `bun run e2e`.

## 4. Docs

- [x] 4.1 Remove the filter chips item from `docs/roadmap.md` (the simple spelling item stays: `add-simple-transliteration` listed it as a non-goal and nothing searches `kitaab` or `3ilm` yet). verify by reading the file.

## Workflow follow-up

- Run lint, typecheck, unit and e2e tests, then `/code-review` and the `spec-checker` agent before archiving.
- Archive the change and sync the `dictionary-search` spec once merged.
