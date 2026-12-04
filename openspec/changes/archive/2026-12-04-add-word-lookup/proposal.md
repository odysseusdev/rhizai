# Proposal

## Why

the app has a frame and a dataset but nothing connects them. the search pill does nothing, the panes are empty, and no one can look up a word, see its root or see its pattern. that is the whole point of rhizai, so until lookup exists the app can't be used for what it was built for.

## What Changes

- the search pill works from the landing screen and the bottom bar. typing Arabic or English gives live results, grouped as words, roots and patterns, with a count line. the text lives in the url, so a search can be shared, reloaded and reached with the back button.
- Arabic matching ignores harakat and treats the usual letter variants as one. inflected forms resolve to their base word (`كاتبون` finds `كَاتِب`), and a bare spelling that fits several words (`كتب`) shows every candidate.
- English searches match the glosses and the transliteration, so `writer`, `books` and `katib` all find something. roots can also be found by their core-idea gloss.
- picking a result opens it. a word opens its word view, a root its root view and a pattern its pattern view.
- the word view shows the type, the Arabic, the transliteration, the meaning, and the formula line (root + pattern = meaning) when both parts are known. when the search was an inflected form it says which form was searched. a source link goes to the exact Wiktionary page.
- the root view shows the root, its core idea and the words built from it, each with its pattern. the pattern view shows the pattern, its plain meaning and example words from other roots.
- narrow screens get a view strip (word, root, pattern) showing only the views that apply, and none when only one applies. wide screens put the word on the left and root and pattern tabs on the right, and picking a word from a list loads it on the left.
- the dictionary data loads in the background the first time it is needed, with a loading state, an error state with retry, and a check that what arrived has the shape the app expects.
- every list and pane has an empty state: no results, no root known, no pattern known, an entry id that does not exist.
- the landing pill, the bottom bar and the empty main pane now behave with real search behind them (see the notes the shell change left for this one: the 320px pill width, the on-screen keyboard and the border contrast).

## Capabilities

### New Capabilities

- `dictionary-loading`: how the app fetches, validates and holds the dictionary files, and what it shows while they load or when they fail.
- `dictionary-search`: how queries are matched (Arabic, English, inflected forms), how results are ranked and grouped, and how the search text lives in the url.
- `word-view`: what the word view shows and when each part is hidden.
- `root-and-pattern-views`: what the root view and the pattern view show.
- `entry-navigation`: the urls for words, roots and patterns, the narrow view strip, the wide root and pattern tabs, and what selecting a result does on each.

### Modified Capabilities

- `app-layout`: the landing screen's pill now searches and moves to the results screen, and its placeholder must not clip at 320px.

## Non-goals

- no clitic stripping (`و ف ب ل ك` and `ال`). the data change logged 12% of common tokens missing without it. it comes in its own change, so search quality will be uneven until then.
- no swipe between views, and no slide motion for views or for landing to results. the strip and tabs switch instantly.
- no collapsible rows (more meanings, dialects, etymology, all forms). the data doesn't hold dialect or etymology text yet, and the rest is better with real content in front of us.
- no filter chips, saved words, audio, frequency ranking or font switcher.
- no offline support or service worker.
- no storybook. the shell design deferred it here and it is deferred again.

these are follow-up changes, not dropped. they are listed in the design so they are not lost.

## UX and accessibility

- new states: data loading, data error with retry, search with no text, search with no matches, a root with no gloss, an entry that has no root or pattern, an entry id that is not in the data.
- results and entry content are real lists, links and headings. the view strip and wide tabs expose which one is selected. the results count is announced politely as it changes.
- the first search on a phone must work with the on-screen keyboard open, which the shell change only checked in desktop chromium.
- Arabic stays at or above the shell's size floors everywhere it appears, including list rows and the pills.

## Impact

- code: `src/lib/search/` (new, pure matching and ranking), plus routes, components and data state in `src/app/`. the generated data files are fetched by url at runtime, not bundled.
- dependencies: `@tanstack/react-query`, `zod` and `msw` (dev), approved for this change. see the design.
- data: no changes to the generated files or the schema. `SCHEMA_VERSION` stays 1.
- tests: unit tests for matching and ranking, component tests with MSW, and playwright for the main journeys.
