# Design

see proposal.md for why and what. this is how.

## Context

- the shell is in `src/app/`: `<Frame>` (two panes, `secondary` for the right), `<BottomBar>` (holds its own search `useState`), `<Landing>` (its own `useState`), `<Arabic>`, `<Transliteration>`, `<EmptyState>`, the reading-mode and theme providers, react-router in declarative mode with `/` and `*`. there is no data loading beyond `manifest.json`, which is imported into the bundle.
- `src/lib/` is pure shared code. it already has `arabic/normalise.ts` (the one normalisation), `arabic/strip-harakat.ts` and the data types in `schema.ts`.
- the generated data (`data/generated/`) is committed: `lemmas.json` (31,321 lemmas, 6.5 MB), `forms.json` (293,791 keys, 10 MB, about 1.7 MB gzipped), `roots.json` (2,798, 35 with a core-idea gloss), `patterns.json` (18), `labels.json` (142), `manifest.json`. a lemma's id is its array index. forms map a normalised string to `[lemmaId, labelId?]` candidates, and the lemma itself is in there too.
- what the data does not hold, and so what this change must not invent: no english search index (glosses are on the lemmas), no transliteration for patterns or roots, no word frequency (so nothing can honestly be called "common"), no dialect or etymology text.
- the shell design left notes for this change (design.md "notes for add-word-lookup"): the sample in the empty main pane only shows when `<Frame>` has no children, the 320px pill clips its placeholder, the bottom bar needs a real on-screen keyboard check, and the schema-mismatch wording needs approval.

## Goals / Non-Goals

**Goals**
- search, word, root and pattern views that match the mockups, on narrow and wide.
- matching and ranking in tested pure code, with the real generated data used in at least one test so the acceptance queries (`كاتبون`, `كتب`, `katib`, `writer`) are proven against what ships.
- every async view has loading, error and empty states.

**Non-goals**
- no change to the generated files or `SCHEMA_VERSION`. anything the data lacks (pattern transliteration, frequency) is logged as a data follow-up, not worked around with guesses.
- no web worker, service worker or offline cache. see risks.
- the follow-ups the proposal lists: clitic stripping, swipe, slide motion, collapsible rows, filter chips.

## Decisions

### 1. folders

- `src/lib/search/` (new, pure, tested in node): `build-search-index.ts` (english token index and root-gloss index from the loaded data), `search-dictionary.ts` (the entry point: query in, grouped results out), `rank-results.ts`, `fold-latin.ts` (lowercase and strip accents for transliteration matching), `latin-root-letters.ts` (a small table from root letters to the Latin form shown under the root, such as `ك ت ب` to `k-t-b`). each has a `*.test.ts` next to it.
- `src/app/data/` (new): `dictionary-files.ts` (file urls), `dictionary-schemas.ts` (zod), `use-dictionary.ts` (the query hooks), `dictionary-provider.tsx` (holds the built search index so it is made once).
- `src/app/routes/` (new files): `search-results.tsx`, `word.tsx`, `root.tsx`, `pattern.tsx`. `src/app/components/` (new files): `result-row.tsx`, `results-view.tsx`, `entry-header.tsx`, `formula-line.tsx`, `searched-form-callout.tsx`, `view-strip.tsx`, `wide-tabs.tsx`, `word-view.tsx`, `root-view.tsx`, `pattern-view.tsx`, `source-line.tsx`, `load-state.tsx`, `entry-not-found.tsx`.
- `src/app/state/use-is-wide.ts` (new): see decision 6.
- why `src/lib/` for search: it has no dom or react in it, AGENTS.md puts shared pure code there, and the node test project already runs it. nothing in it imports from `src/app/`.

### 2. how the data loads

- the four files are imported with vite's `?url` suffix (for example `import lemmasUrl from "../../../data/generated/lemmas.json?url"`), so vite emits them as hashed static assets and does not bundle 17 MB of json into the app. the manifest stays imported, since the gate needs it synchronously.
- one TanStack Query query per file, `staleTime: Infinity` and `gcTime: Infinity`, so each file is fetched once per visit and the browser's http cache (the names are hashed, so they can be cached for good) covers later visits. `lemmas`, `roots`, `patterns` and `labels` are needed for any entry. `forms` is needed for Arabic search and for the searched-form callout.
- fetching starts when the search pill takes focus on landing or the first character is typed, whichever is first, and on any entry route. the landing screen never waits for it.
- each response is parsed with zod before use. a failed parse is thrown, so it lands in the same query error state as a failed request, and nothing partial is used. the zod schemas are written to match `src/lib/schema.ts`, and a test checks that the real generated files pass them.
- `useDictionary()` returns `{ status: "loading" | "error" | "ready", data, retry }`. views use `<LoadState>` for the loading and error cases, so every view has the same words and the same retry button.
- the search index (decision 3) is built once when all files are ready and kept in context, not rebuilt per render.
- why TanStack Query: loading, error, retry and caching are exactly the four states this change needs, and AGENTS.md already chose it. alternative was a small `fetch` hook plus a context, which means writing retry and in-flight dedupe by hand. see the dependency table.
- alternative to `?url`: a vite plugin copying the files to `public/`. more config for the same result, and `?url` gives hashes for free.

### 3. search

- `searchDictionary(index, data, query, limits)` returns `{ words, roots, patterns, patternsFromWords, totals }`. it is a plain function, so it is easy to test and has no react in it.
- query handling: trim, then pick the path by script. if the query has any Arabic letter, use the Arabic path. otherwise the English path. mixed text uses the Arabic path.
- Arabic path: `normalise(query)`, then an exact lookup in the forms index, then a prefix range over the forms keys. `Object.keys(forms)` is already in code-unit order because the pipeline writes sorted keys (a task confirms this on the real file, and sorts once at load if it does not), so the prefix range is a binary search to the first key at or after the prefix and a short walk while keys still start with it. candidates are deduplicated by lemma, keeping the best match kind (exact, then prefix of a form, then prefix of a headword).
- roots on the Arabic path: the query with spaces removed against each root's letters with spaces removed, exact or prefix. 2,798 roots, so a linear scan is fine.
- English path: the index maps lowercase gloss words (split on anything that is not a letter or digit) to lemma ids, and folded transliterations to lemma ids. every query word must match, and the last word may match as a prefix so live typing works (`writ` finds `writer`). roots also go through an index of their core-idea words (35 roots have one).
- patterns: a pattern matches when its template, normalised, matches the Arabic query the same way. if none do, `patternsFromWords` holds the distinct patterns of the words in the result, which is the "in these results" group.
- order and limits: exact before prefix before other, then fewer glosses words first, then lemma id so the order is stable. words are capped at 30, roots at 10, patterns at 10, totals count everything. constants live in one place and are tuned in the tasks against real queries.
- why not a search library (MiniSearch, Fuse): the matching rules here are specific (shared normalisation with the build, the forms index, resolve-to-lemma) and the data already holds the index. a library would index 31k glosses we can index in a few lines, and would not know about forms. this is generic-looking code but it is app-domain code. recorded here as the package considered and not used.
- why linear scans are acceptable: the work per keystroke is a binary search, a bounded walk, and a scan of 31k lemma gloss tokens that is built into a map once. the tasks measure it and set a budget (see risks).

### 4. urls and state

state ladder from AGENTS.md: server data stays in TanStack Query, shareable ui state lives in the url, the rest is `useState`.

| address | shows |
|---|---|
| `/` | landing (unchanged) |
| `/search?q=…` | results. `q` is the search text |
| `/word/:lemmaId?q=…&tab=root\|pattern` | a word. `q` is the text the user searched, so the callout can name the form. `tab` only matters on wide |
| `/root/:rootId?q=…` | a root. on wide the left pane shows its base word |
| `/pattern/:patternId?q=…` | a pattern. on wide the left pane shows its first example |
| `*` | not found (unchanged) |

- the pill's text is always the `q` in the url. typing writes it with `replace: true` once the user is already on `/search`, so one result screen is one history entry. the first keystroke from landing, and any keystroke from an entry page, pushes `/search` once. the pill keeps local state for the text and writes the url on each change, so the caret does not jump.
- ids are the array index in the generated files, which is only stable within one data version. a shared link can point at a different word after a data refresh. recorded as a risk, not fixed here, since changing the data to stable ids is a schema change.
- an invalid or unknown id renders `<EntryNotFound>` inside the frame, never throws.
- selecting a result: a word goes to `/word/:id?q=`. on narrow a root or pattern goes to its own view. on wide it goes to `/root/:id` or `/pattern/:id`, where the route component works out the left word (decision 6). every row is a real link (`<Link>`), so open-in-new-tab works.
- on wide, picking a word in a right-pane list goes to `/word/:id?tab=root` (or `tab=pattern`), which keeps the tab and loads the word on the left. on narrow the same link opens the word view and `tab` is ignored.

### 5. views

- `<WordView>` renders `<EntryHeader>`, `<FormulaLine>` (only when `root.gloss` and `pattern.meaning` both exist), `<SearchedFormCallout>`, the root and pattern pills (links) and `<SourceLine>`.
- the callout compares `normalise(q)` with `normalise(lemma.headword)`. if they are the same, or `q` is empty, there is no callout. otherwise it looks `normalise(q)` up in the forms index for this lemma and uses its label if it has one. the callout needs the forms index, so it waits for the same load state as search.
- `<RootView>` header (letters, Latin letters from `latin-root-letters.ts`, gloss pill if any), then member rows with pattern, then the source line. members show the first 10 and a "Show all" button reveals the rest. there is no ordering by commonness because the data has none, so the order is the data's own.
- `<PatternView>` header and example rows (each shows its root), and a note that pattern meanings are written for the app.
- rows are one component, `<ResultRow>`, used by search results, root members and pattern examples, so spacing, the 64px minimum height and the highlighted "you are here" row (with `accent` and a non-colour cue, so it passes the colour-only rule) are made once.
- the view strip and the wide tabs use shadcn `tabs` (Base UI underneath), added with the shadcn cli. they expose selected state for free. on narrow, choosing a segment navigates, and the selected segment comes from the route, so the strip stays in step with back and forward.
- loading and error states come from `<LoadState>`. empty states reuse `<EmptyState>`.

### 6. narrow or wide

- the shell switches layout with css only. this change needs one extra thing css can't do: on narrow `/root/:id` shows the root view, but on wide it shows the root's base word on the left and the root tab on the right. so `use-is-wide.ts` (new) is a small hook over `matchMedia("(min-width: 48rem)")`, matching tailwind's `md` (the shell's breakpoint), updated on change.
- it is a width query, not device detection, so the handoff rule holds. layout itself still comes from the shell's css.
- one component, `<EntryScreen>` (new), serves all three entry routes. it asks the hook, asks `resolveEntry` (new, pure, in `src/lib/search/`) what the address means, and passes the right content to `<Frame>` as `children` and `secondary`. `resolveEntry` decides the left word, the strip segments and the open tab, and ignores a `word` in the address that does not belong to the root or pattern, so a stale link cannot show a word under the wrong root. the routes themselves only read the address.
- a root or pattern opened from search, with no word picked, has only its own segment in the narrow strip. the strip still shows, with one segment, so the layout does not change shape between entries. root and pattern views shown beside a word on wide are `embedded`: no page title and one heading level down, so the page has one title and one h1.
- the base word of a root: the data does not mark verb forms, and root members are not listed form I first (for `ك ت ب` the first members are forms X, IV and VIII). so the base word is the member verb with the fewest letters once harakat are stripped (form I is the shortest), ties by lemma id, and if the root has no verb its first member. it is a pure function in `src/lib/search/` with tests on real roots (`ك ت ب` gives `كَتَبَ`).
- why a hook and not render both: rendering both would mount two copies of every list, double the ids on the page and double the work.

### 7. landing to results and focus

- the landing pill and the bottom-bar pill are different elements in different places, so the first keystroke unmounts one and mounts the other. the keystroke must not be lost and focus must carry across.
- `<Landing>` navigates to `/search?q=<text>` on change, with `state: { keepFocus: true }`. the bottom-bar pill reads that state on mount, focuses its input and puts the caret at the end. the text comes from the url, so nothing is lost.
- this is the part most likely to differ on a real phone, where moving focus between two inputs can close and reopen the on-screen keyboard. the shell notes already said the keyboard has only been tried in desktop chromium. the tasks include a manual check on a real phone, and a fallback: if the keyboard closes, the landing pill is rendered in the same place in the tree for both routes by making `Landing` and `Frame` share a layout route with one pill. recorded as a risk.
- the slide animation from landing to results is a follow-up. it needs the shared-pill layout above, so doing that work later keeps this change small.

### 8. dependencies

AGENTS.md says adding any package needs a check with Jimmy. these three were approved for this change. checked against the bar on 2026-12-04:

| package | for | alternatives | bar |
|---|---|---|---|
| `@tanstack/react-query` 5.108.4 | fetching, caching, loading, error and retry for the four files | a hand-written `fetch` hook and context | MIT, published 2026-11-23, ships types. runtime dependency, size recorded after install |
| `zod` 4.6.7 | checking the shape of fetched files, as AGENTS.md says to for outside data | valibot (smaller), hand-written validators | MIT, published 2026-10-12, ships types. runtime dependency |
| `msw` 3.0.8 (dev only) | faking the file responses in component tests at the network layer | stubbing `fetch` by hand | MIT, published 2026-11-26, ships types. never reaches the browser |

- sizes for the two browser packages are checked after install against the built output, and recorded in the task. if zod's weight is a problem, `zod/mini` is the fallback.
- shadcn components added (generated into `src/app/components/ui/`, which stays close to upstream): `tabs`, `skeleton` (for loading rows), `badge` if the pills need it. the shadcn cli does not add npm packages beyond what base ui already provides, and the tasks verify that before and after.
- `AGENTS.md` is updated: the "will be" wording for TanStack Query, MSW and zod becomes "installed in `add-word-lookup`", and the structure notes get `src/lib/search/` and `src/app/data/`.

### 9. testing

- `src/lib/search/*.test.ts` (node): matching, folding, ranking, limits, patterns from words. plus one test that loads the real generated files and checks the acceptance queries, so a pipeline change that breaks search fails in ci.
- component tests (jsdom, testing library, MSW serving small fixture files): loading, error then retry, malformed file, results grouped and linked, no matches, word view parts shown or hidden, callout cases, view strip segments, wide tabs, not-found entry.
- e2e (playwright, real built data): landing to results to word to root on narrow and wide, reload on an entry url, back button through a search, keyboard-only use, 320px with no sideways scroll, axe on results, word and root views in both themes.
- the shell's note on border contrast (wcag 1.4.11) gets a computed-ratio test on the input and card borders, since no test covers it yet.

## ui copy

no new voice is needed. the rules in AGENTS.md apply: sentence case, proper nouns capitalised, Australian spelling, plain and friendly. these strings are not in the mockups. Jimmy approved them on 2026-12-04. the ones the mockups show are used as drawn.

| where | string |
|---|---|
| results count | "3 results for كتب" (mockup). one result is "1 result for …". |
| group headings | "Words", "Roots", "Patterns", and "Patterns · in these results" (mockup) |
| no matches | title "No matches for “…”", hint "Check the spelling, or try one word at a time." |
| loading | "Loading the dictionary…" |
| load error | title "The dictionary didn't load", hint "Check your connection and try again.", button "Try again" |
| unreadable file | same as load error. the user can't act on the difference. |
| entry not found | title "We couldn't find that entry", hint "It may have moved when the dictionary was updated.", link "Back to the start" |
| root list heading | "Words from this root". the mockup says "Common words, with their pattern", but the data has no frequency, so "common" would be untrue. [to confirm: Jimmy picks, or we keep the mockup wording.] |
| show all | "Show all" (mockup), and "Show fewer" to collapse |
| view strip and tabs | "Word", "Root", "Pattern" (mockup) |
| formula line | "(writing) + (the doer) = writer" shape from the mockup, text from the data |
| searched form | "You searched {form} ({transliteration}), the plural: **writers**" (mockup). without a label: "You searched {form}, a form of this word." |
| source line | "Source: Wiktionary · CC BY-SA 4.0". pattern view: "Pattern meanings are written for rhizai." |
| result subtitle for a pattern | "as in {example word}" (mockup) |
| empty state, wide right pane | the shell's "No root or pattern yet" stays |

## Measured so far

- built size of the browser packages, standalone and minified then gzipped: `@tanstack/react-query` about 11 kB, `zod` classic about 91 kB, `zod/mini` about 7 kB. the whole app's js went from 181.5 kB to 160.8 kB gzipped when the schemas moved to `zod/mini`, so that is what the app uses. the schemas are typed against `src/lib/schema.ts`.
- fetch, parse and validate for the real files, measured in bun on a desktop (the cpu could not be throttled without a browser run): `forms.json` parse 77 ms and validate 151 ms, `lemmas.json` 15 ms and 17 ms, the rest under 5 ms. about 270 ms in total, so about 1.1 s on a cpu four times slower. the budget is 400 ms on desktop, which this meets, and the phone check in 7.3 confirms it on a real device.
- search on the real data, in bun on a desktop: building the search index 112 ms (once, after the files load), then 0 to 10 ms a query, the slowest being the one-letter `a` over 12,517 words. so the load budget holds: about 270 ms to fetch-parse-validate plus 112 ms to index is about 380 ms against the 400 ms budget. it is tight, and the phone check in 7.3 is where it is confirmed.
- the forms keys in the real file are already in code-unit order, so prefix search needs no sort. five of 31,321 lemmas are not in the forms index under their own spelling (none matter for search).
- vite inlined `patterns.json` (2 kB) as a data url. `assetsInlineLimit` now keeps json as real files, and the built output has all five as hashed assets.

## Checked at the end

- the border contrast gap the shell change noted (wcag 1.4.11) is measured in `tokens.node.test.ts`. first we darkened the input border to 3:1 (primitives `--neutral-500` and `--night-400`), but Jimmy found it too heavy next to the handoff, so it went back to the handoff's soft border (`--neutral-300`, `--night-500`). wcag 1.4.11 only asks 3:1 for what is needed to identify a control, and the pill and round buttons are identified by their search icon, text or label (all passing the 4.5:1 text pairs), with the floating shadow separating them from the page. the test now holds the input border to the same 1.15:1 floor as card borders. the card and row borders stay soft (1.2 to 1.4:1). the new text pairs (root and pattern colours on the page, cards and the highlighted row, and the highlight marker) all pass, at 6.5:1 or better.
- the playwright specs for this change (`e2e/lookup.spec.ts`, `e2e/search.spec.ts`) are written but were not run on the machine that built this, since browser runs are not done there unless asked. ci runs them. the tab panel pattern (shadcn tabs over a route-driven view) is the part most likely to need a fix once axe has looked at it.
- the real phone check (task 7.3) was done by Jimmy on a Samsung Galaxy Z Fold (unfolded and folded, Chrome with the address bar at the bottom). the keyboard stays open across the landing to results switch, so the shared-layout fallback from decision 7 is not needed. it found a gap between the floating bar and the keyboard, fixed with `interactive-widget=resizes-content` in the viewport meta and confirmed gone. it also found the bar's placeholder clipped at narrow width, now a size smaller with an ellipsis (not re-checked on the device). the same pass led to: a short wait before results change while typing, Enter opening an exact match, rows and the word view showing the plain meaning apart from "verbal noun of ..." notes, the count line hidden from sight, no tab strip for a single segment, and more even spacing.
- the ui copy in the table above is what the app uses. Jimmy approved it on 2026-12-04.

## Risks / Trade-offs

- [parsing 17 MB of json on a phone is slow and blocks the main thread] → load in the background from the first focus, show loading, and measure: the tasks record parse and validation time on a throttled cpu and set a budget. if it is too slow, move parsing and index building into a web worker as its own follow-up change.
- [zod over 294k form keys may be slow] → measure. if it costs more than the budget, validate the small files fully and validate `forms.json` by shape (object, and a sampled check of its entries), with a comment saying why. `src/lib/schema.ts` types still describe it.
- [first-time visitors download about 1.7 MB of forms plus the other files before results show] → hashed files are cached for good after that. the loading state is honest about the wait. a follow-up can split forms by first letter if it matters.
- [ids are array indexes, so a shared link can point at a different entry after a data refresh] → accepted for now, noted in the openspec follow-ups. fixing it means stable ids in the schema.
- [focus and the on-screen keyboard across the landing to results switch may behave differently on real phones] → the manual phone check and the shared-layout fallback in decision 7.
- [search quality without clitic stripping: about 12% of common tokens will not match] → stated in the proposal as a non-goal. the "no matches" hint is the only help for now.
- [vite inlines assets smaller than 4 kB as data urls, which would inline `labels.json` and `patterns.json`] → a task checks the build output, and sets `assetsInlineLimit` for json if needed. fetch handles data urls, but MSW and the cache story are simpler with real files.
- [the form label wording comes straight from wiktionary tags, so some labels read oddly (the data has 142, for example "alternative Arabic Medieval")] → the callout and row subtitle show the label as it is. a curated map for the common ones is a follow-up if it looks rough.

## Follow-ups (not in this change)

so they are not lost: clitic stripping, swipe between views, slide motion for views and landing to results, collapsible rows (more meanings, dialects, etymology, all forms), filter chips, storybook, a web worker for parsing, stable ids, pattern and root transliteration in the data, and word frequency for "common words".

## Open Questions

- the root list heading wording (see ui copy). deferrable, since either choice is one string.
- 13,818 of 31,321 lemmas have no root and 22,025 have no pattern, so the no-root and no-pattern states are common, not edge cases. nothing to decide, but the tasks test them with real examples.
