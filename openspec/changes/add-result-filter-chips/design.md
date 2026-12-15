# Design

## Context

see proposal.md for why. what is there today:

- `searchDictionary` (`src/lib/search/search-dictionary.ts`) returns all three groups, each cut to `SEARCH_LIMITS` (30 words, 10 roots, 10 patterns today), with the full totals alongside. when no pattern matches directly, the patterns are taken from the (already capped) words.
- `SearchResultsScreen` (`src/app/routes/search-results.tsx`) runs it in a `useMemo` on the settled text and gives the result to `ResultsView`, which renders three `Group` sections: stacked on narrow screens, a three-column grid from `md`. the list is keyed on the query, so each new query fades in.
- the search text lives in the address as `?q=`. `searchPath(text)` builds it and `useSearchText` replaces the history entry on every change.
- `SegmentedControl` (a `ToggleGroup` with a label above) and the ui `toggle-group` already exist. `AGENTS.md` says shareable ui state goes in the url, and that a message that must outlive its component uses `aria-live`, not `role="status"`.

## Goals / Non-Goals

**Goals:**
- the filter is one value (`all`, `words`, `roots`, `patterns`) in the address, read in one place.
- chip counts never change when a chip is picked.
- the search work stays in `src/lib/` as pure code and is unit tested.

**Non-Goals:**
- no new matching or ordering rules.
- no paging, infinite scroll or "show more".
- no sticky chip row. the tab strips are sticky, but a results page is short enough to start with. [to confirm: revisit after trying it on a phone with 25 rows]

## Decisions

**1. The filter is a url param, `filter`, written with a new history entry.** `?q=write&filter=words`, with `all` meaning no param at all, so existing urls and the landing handoff are unchanged. picking a chip pushes an entry (the spec says back returns to the previous filter), while typing keeps replacing, as today. `searchPath(text)` grows an optional `filter` argument and builds the address; every existing caller passes no filter, so changing the text drops it, which is the "typing resets to All" rule with no extra code.
- alternative: `useState` in the screen. rejected, since reload, sharing and back would lose it, and `AGENTS.md` puts shareable ui state in the url.
- alternative: a path segment (`/search/words?q=`). rejected, since it makes a second route for the same screen and the landing and pill code all build `/search`.

**2. A pure `result-filter` module in `src/lib/search/` (new).** it holds the `ResultFilter` type, the list of values in chip order, and `parseResultFilter(value: string | null): ResultFilter`, which narrows anything unknown to `all`. the app reads the param through it, so a bad url never reaches the view.

**3. `searchDictionary` takes the filter and picks the cap.** a fourth optional argument, `filter: ResultFilter = "all"`. `SEARCH_LIMITS` drops to 5 for each group (All view). a second constant, `FILTERED_SEARCH_LIMITS` (200 each, the hard limit), applies to the one group that is picked, and the other groups use the usual cap, since they are not shown. totals are unchanged by the cap, so the chip counts are the same in every filter.
- patterns taken from words are worked out from the first 30 words (a new `PATTERN_SOURCE_WORDS` constant), whatever the filter or the cap. this has to be its own constant now: tied to the 5-word default it would find patterns in only 5 words, and tied to the filtered cap the Patterns chip count would change when Words is picked, which looks like a bug. the cost is that Patterns does not look past the first 30 words.
- the exact-match logic for Enter (`url-search-pill.tsx`) does not use the filter and is not touched.

**3b. Show more pages in the view, not in the search.** the search returns up to the hard limit for the picked group in one go (a few hundred light rows of data, no new work for a search that already ranks everything it reads), and the view shows the first 25 and reveals 25 more per press, with `useState` in a new `ShownCount` wrapper inside the filtered group (new, in `results-view.tsx` or its own file). the wrapper is keyed on the query and the filter, so a new search or a different chip starts at 25 again, and nothing goes in the url.
- alternative: search again with a bigger cap on each press. rejected, since it repeats the ranking work and the list would flicker.
- alternative: `shown` in the url. rejected (decided with Jimmy): it adds noise and history entries, and a long expanded list is not worth sharing.
- the button reads `Show 25 more`, or `Show 17 more` when fewer than 25 are left, and goes away once everything found is listed. at the hard limit with more found, the button is replaced by a note to narrow the search. the button is the same element across presses and focus stays on it. a new row's heading and links are plain list items, so nothing moves focus.

**4. The screen reads the filter and `ResultsView` takes a `filter` prop.** `SearchResultsScreen` reads it with a new `useResultFilter` hook (new, `src/app/state/`, next to `use-search-text.ts`), which returns `{ filter, setFilter }`, and passes it to `searchDictionary` (in the memo's dependencies) and to `ResultsView`. `ResultsView` draws the chips, then either the three groups (All) or just the picked one. the key on the query stays, so a filter change does not replay the fade.

**5. A picked group is one centred column.** on wide screens a single list at full width is hard to read, so the filtered `Group` sits in a column capped at a readable width (about `max-w-2xl`, centred) rather than spanning three columns. a picked group is always shown, even at count 0, with its own empty text (the `hidden md:flex` for empty groups only applies in All).

**6. `ResultFilterChips` (new, `src/app/components/result-filter-chips.tsx`) is a `ToggleGroup` with single selection, like `SegmentedControl`, but with no label above it.** it has an `aria-label` ("Filter results"), 44px items, an icon-free text label plus the count, a pressed style that is more than colour (the border and weight change, matching the existing `aria-pressed` look), and `overflow-x-auto` on its own row so nothing scrolls the page at 320px. a chip with a count of 0 is `disabled` unless it is the picked one. a count that is a lower bound shows a `+`, as the existing count line does. ui under `components/ui/` is not edited.
- alternative: reuse `SegmentedControl`. rejected, since it has a visible label above it and is built for settings, full width with equal segments.
- alternative: `tabs` from ui. rejected, since these are filters on one list, not views, and tabs would announce a tab panel.

**7. The announcement is a separate `aria-live="polite"` line in `ResultsView`.** it stays mounted across filter changes (the view is keyed on the query, not the filter), and says what is listed now. the existing `role="status"` count line is about the whole search and is left alone.

### UI copy (for approval)

there is a voice in the app already (plain sentence case, as in "No words" and "Search results"), so this follows it and adds only these strings:

- chip labels: `All`, `Words`, `Roots`, `Patterns`, each followed by its count, such as `Words 142`.
- group name for screen readers: `Filter results`.
- when a picked list is cut: `Showing 25 of 142 words`, `Showing 50 of 142 words` and so on, under the list, only while more are found than listed. a count that is a lower bound reads `Showing 25 of 4000+ words`.
- the button: `Show 25 more`, or `Show 17 more` for the last few.
- at the hard limit: `Showing 200 of 4000+ words. Try a more specific search to narrow them.`
[to confirm: Jimmy, new wording for approval]
- live line (polite, updates when Show more is pressed): `Showing 50 of 142 words`, `Showing 3 roots`, `Showing all results`.
- a picked group with nothing in it: the existing `No words`, `No roots`, `No patterns`.

## Risks / Trade-offs

- [pushing a history entry may trigger the slide transition used for navigation] → check `use-directed-navigate.ts` and `slide-transition.tsx` while building, and make the filter change a plain `navigate` that does not slide. if it cannot be avoided, fall back to `replace` and change the "back" scenario.
- [up to 200 rows after many presses] → each press adds 25, so it is the reader's choice, and the rows are light. check scroll and typing on a mid-range phone, and lower the one constant if it drags.
- [the picked group stays picked while the dictionary reloads or errors] → the chips only show once results exist, so loading and error screens are unchanged.
- [a filter in the url for a query with no matches] → the no-matches message wins and the chips are not drawn, so the stale param does no harm and is dropped by the next keystroke.
- [Patterns from words only looks at the first 30 words] → accepted so the counts stay put, see decision 3.

## Open Questions

- the exact numbers (5 to start, 25 filtered, 25 per press, 200 hard limit). they are constants and the scenarios use the constants, not the numbers.
