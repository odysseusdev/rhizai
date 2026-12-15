# Proposal

## Why

a search like `write` or `book` matches a lot: dozens of words, a handful of roots, some patterns. on a phone the three groups stack, so the roots and patterns sit well below a long word list, and the word list stops at 30 with no way to see more. thirty rows is also a lot to scroll past on a phone just to reach the roots. a learner who only wants the roots, or only wants more words, has to scroll past everything else, and cannot reach anything past the cap.

## What Changes

- a row of filter chips above the results: **All**, **Words**, **Roots**, **Patterns**. each chip shows its group's count. All is the default.
- picking a chip shows only that group, as one full-width list. on wide screens that replaces the three columns.
- **the default lists get shorter**: All shows the top 5 of each group (was 30 words, 10 roots, 10 patterns). the counts still show the full totals, and the chips are how you see more.
- a picked group lists 25 to start with, and a **Show more** button under it adds 25 each press, up to a hard limit of 200 [to confirm: the number]. on a wide screen each column of All also has its own **Show more**, adding 10 at a time to that column only. a line under the list says where you are (`Showing 25 of 142 words`), and when the limit is hit it says to narrow the search. how far you have expanded is not kept in the address: a reload, back or a new search starts at 25 again.
- the filter is kept in the address (`?q=write&filter=words`), so reload, sharing and the back button keep it. changing the search text goes back to All.
- a chip for a group with no results is disabled, unless it is the selected one, which then shows that group's empty message.
- the chips show on every results screen, English or Arabic, whenever there is anything to filter.
- the screen-reader count line (`role="status"`) stays about the whole search, not the filter.

non-goals:
- no new filters beyond the three groups (no part of speech, no root or pattern filter).
- no Show more in the All view on a phone, which stays a short overview (the chips do the job there). no paging, and the expanded length is not in the url.
- no way past the hard limit. a learner narrows the search.
- no change to how results are matched or ordered.
- no filter on the landing screen, recent searches or the empty search screen.
- no new dependencies.

UX states and accessibility (Show more included: a real button, focus stays on it after pressing, and the line under the list is announced politely): chips are a toggle group (one pressed at a time) with a visible group name for assistive tech, pressed state and a 44px touch height, so they work at 320px wide (the row scrolls inside itself if it has to, the page never does). loading and error use the screens' existing skeleton and retry, with the chips hidden until results exist. the empty state is the existing no-matches message, and a selected group with nothing in it keeps its own empty text. the pressed state must not rely on colour alone. focus stays on the chip after picking it, and the list change is announced by a polite status, so keyboard and screen reader users are not moved.

## Capabilities

### New Capabilities

none.

### Modified Capabilities
- `dictionary-search`: result filter chips and the filter in the address (new requirements), a larger cap, and Show more, while a group is filtered (changes "Result order and limit"), and one full-width column while filtered (changes "Results layout").

## Impact

- `src/lib/search/search-dictionary.ts`: an optional filter so one group is listed up to a higher cap, and patterns from words still work when only patterns are listed. its tests.
- `src/app/state/`: the filter read from and written to the address, alongside `use-search-text.ts` (which drops it when the text changes).
- `src/app/components/results-view.tsx` and a new chip row component; `src/app/routes/search-results.tsx` passes the filter in.
- tests: search unit tests for the caps, route tests in `search-results.test.tsx`, and an e2e check for choosing a chip and reloading.
- no dependencies, no data or pipeline change. the roadmap loses the filter chips item when this ships.
