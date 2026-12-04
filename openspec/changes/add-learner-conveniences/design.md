# Design

## Context

see proposal.md for why. what exists today, checked in the code:

- the shell keeps per-device choices (reading mode, theme) in local storage through `src/app/state/safe-storage.ts`, in a provider with a pure helper module and a test next to it (`reading-mode.ts`, `reading-mode-provider.tsx`).
- the search text lives in the address (`?q=`) and in a shared draft (`search-draft-provider.tsx`) so every pill shows one text. `url-search-pill.tsx` already owns the pill's `onKeyDown` (Enter opens an exact word).
- entries read the search text they were opened from: `entry-route.tsx` passes `q` to `EntryScreen`. results rows, root and pattern chips and the exact-word Enter all build their address with `wordPath` / `rootPath` / `patternPath`, which carry `q`. so "a search led to an opened entry" is already visible in one place, the entry route.
- `entry-header.tsx` renders the hero Arabic (`<Arabic size="hero">`) for all three entry kinds, as an `h1` or, in the wide right pane, an `h2`. `Arabic` applies the reading mode through `showsHarakat(mode)` and `stripHarakat`.
- the landing screen is `routes/landing.tsx`. the empty search screen is the frame's empty state (`search-results.tsx`, `isEmpty`).
- `use-is-wide.ts` already answers "is this the wide layout" with a media query.
- there is no toast, tooltip or kbd component in `components/ui/` and no keyboard handler above the pill apart from the strip's arrow keys.

## Goals / Non-Goals

**Goals:**
- three conveniences that each work and test on their own, with no new package.
- every one degrades quietly: no clipboard, blocked storage and narrow screens all leave a working app.

**Non-Goals:**
- a general shortcuts system or a shortcuts help dialog. there is one global key rule, kept small.
- a toast system. the one message we need is inline.
- changing how the draft, the address or focus-on-open work.

## Decisions

### 1. copy: one `CopyButton`, text decided by the header (new)

`EntryHeader` already has `arabic` and sits inside `ReadingModeProvider`. it computes the string to copy with the same rule as `Arabic` (`showsHarakat(mode) ? arabic : stripHarakat(arabic)`) and hands it to a new `copy-button.tsx` that knows nothing about Arabic. to avoid two copies of that rule, the rule moves to a tiny exported helper next to `showsHarakat` in `state/reading-mode.ts` (`arabicForMode(text, mode)`), and `Arabic` uses it too. that is a small touch in `Arabic`, not a refactor of it.

`CopyButton` takes `text` and `label` ("Copy Arabic" plus the word, built in the header), calls `navigator.clipboard.writeText`, and keeps `status: "idle" | "copied" | "failed"`. a `useEffect` timer resets it after 2 seconds (6 for the failure message, which asks the person to do something), and the timer is cleared when `text` or the component changes, so a status never follows the user to a new entry (the header is keyed by `entryKey`, so it also remounts). the status text sits in an `aria-live="polite"` element that is always in the DOM (empty when idle) so the announcement is reliable. it is not `role="status"`, since on wide screens two headings are on the page and the page already has status regions that are looked up by role, and is visually a small line under the pill-less header or beside the button, to be settled with the layout in the build.

placement: the button sits beside the hero Arabic, in a row with the heading, so the heading's centring and the focus target (the heading) do not change. the button is outside the `h1`, so the heading's accessible name stays the word.

alternatives:
- a toast (sonner). rejected: a new package for one message, and `AGENTS.md` asks us to ask first. an inline live region meets the "action results are announced" rule.
- `document.execCommand("copy")` fallback. rejected: deprecated, and the clipboard API is available in every browser we support over https and on localhost. failure is reported, not hidden.
- always copying with harakat. not chosen, per the decision on 2026-12-05: copy what is shown.

### 2. shortcuts: Cmd or Ctrl plus K and Escape only (new)

`use-search-shortcut.ts` (new) is mounted once in the app shell. on `keydown` it:
1. does nothing unless `useIsWide()` is true.
2. does nothing if `event.isComposing`, or a modal or popover is open. "open" is read from the DOM (`[role="dialog"]`, and the menu's popover) rather than new state, since Base UI already puts those there. [to confirm: the exact attribute Base UI sets on an open popover, found in the build.]
3. for Ctrl or Cmd plus `K`: focuses the pill and calls `preventDefault()`, from anywhere, including from another field.

the pill is found by a fixed id on the input (`search-input`), since only one pill is mounted at a time (landing, or the one in the bottom bar). the focus moves with the caret at the end, as `SearchPill` already does on mount. this keeps the pill free of a ref registry. risk below.

Escape lives in `url-search-pill.tsx`'s existing `onKeyDown`, wide only: it calls `setDraft("")` and `blur()` on the input. it ignores composing keystrokes like Enter does. the input also gets `aria-keyshortcuts="Control+K Meta+K"` on wide.

decided with Jimmy on 2026-12-05: no plain `/`. that also removes the WCAG 2.1.4 problem (single character keys), so there is no preference, no provider, no menu switch and no `/` hint. a visible hint is not planned, since Cmd+K is a familiar convention and `aria-keyshortcuts` covers assistive tech.

alternatives:
- bind the listener per pill. rejected: the pill is not mounted on every screen state and swaps during the landing move.
- a shortcuts library (hotkeys-js, react-hotkeys-hook). rejected: one rule, around 20 lines, and the package bar is about hard problems.
- a ref registry for the pill. rejected for now: more plumbing for one caller, an id does the same job.

### 3. recent searches: pure list helpers, a provider, a list component (new)

- `state/recent-searches.ts` (new, pure, tested): `MAX_RECENT_SEARCHES = 8`, `addRecentSearch(list, text)`, `parseRecentSearches(stored)`, and the key. matching ignores case, harakat and surrounding spaces by reusing the existing normaliser in `src/lib/` (`stripHarakat` plus lower case and trim). the text that is kept is the trimmed text as typed, not the normalised one, so it shows as the user wrote it. parse validates with `zod/mini` (already installed, used for outside data) and keeps at most 8 strings, dropping anything else. [to confirm: whether zod's cost is worth it for `string[]`. the repo rule says to parse outside data with zod, so we follow it.]
- `state/recent-searches-provider.tsx` (new): holds the list in state, initial value from `readStoredValue`, writes through `writeStoredValue` on each change, exposes `recents`, `recordSearch(text)` and `clearRecents()`. one provider above the routes, beside the draft provider.
- recording: `EntryRoute` has the entry and `q`. in an effect that runs when a valid, found entry opens with a non-empty `q`, it calls `recordSearch(q)`. this one place covers result rows, root and pattern chips from results, and the Enter exact-word shortcut, with no change to the links. entries that never resolve (not found) record nothing. re-running on reload or back just moves the text to the front, which the dedupe makes harmless. the effect depends on the text and the entry id, not on every render.
- showing: `recent-searches-list.tsx` (new): a `section` with a heading, a `ul` of buttons and a clear button. each button shows the text in `<Arabic size="ui">` when it has Arabic letters (same check `results-view.tsx` uses) or plain text with `<bdi>` otherwise. pressing one calls the shared `setDraft(text)`, which already updates the address and the results (and on landing starts the first-search motion). it also focuses the pill, matching what typing does. on clear, focus goes to the pill on wide screens only, since on a phone it would raise the keyboard. searches over 100 characters are not kept.
- where: `landing.tsx` under the pill (rendered only when the list is non-empty), and `search-results.tsx` in the `isEmpty` branch. the frame's empty state there today is the `undefined` child, so the screen passes the list as the child when there are recents and leaves it as is when there are none. on the search screen the list comes with a screen-reader-only `h1` ("Search"), so the page keeps a level-one heading. the "Recent searches cleared" message is a polite live region (`aria-live`, not `role="status"`, because the page already has status regions that are looked up by role) held by the provider, so it stays in the page when the list goes away.
- not shown while there is text: on the landing screen typing swaps to the results screen anyway, and the search screen's `isEmpty` branch only renders when the text is empty.

alternatives:
- a dropdown under the pill when focused. rejected by the 2026-12-05 decision, and it collides with the bottom bar on narrow screens.
- recording every keystroke or settled text. rejected: noise. "led to an opened entry" matches what the learner actually looked up.
- storing entry ids. rejected: they change when the dictionary data is rebuilt, and the text works even if the entry moves.

### 4. the sample word on the empty screen (modified)

`frame.tsx` has the sample as a hardcoded `<Arabic size="hero">` and `<Transliteration>` inside the "Nothing here yet" empty state. it changes from كَاتِب and kātib to بَحْث and baḥth ("search"). nothing else about it changes: same sizes, same reading-mode behaviour, same place. `frame.test.tsx` asserts the old word in three places and is updated. the word is hardcoded and not read from the dictionary, so it does not depend on the data. [to confirm: Jimmy's "no results found screen" is read as this screen, because it is the only empty screen with a sample Arabic word. the "No matches for ..." screen only echoes what was typed. say if the other screen was meant.]

### Copy (UI text) for approval

the app voice is the learner's dictionary: plain, friendly, sentence case, Australian spelling. proposed strings:

- copy button name: "Copy Arabic: كَتَبَ" (the word follows the reading mode). visible status: "Copied". failure: "Couldn't copy. Select the word and copy it instead."
- sample word on the empty screen: بَحْث, transliteration "baḥth".
- recent searches: heading "Recent searches", clear button "Clear", clear status "Recent searches cleared". the clear button's accessible name is "Clear recent searches".

## Risks / Trade-offs

- [a duplicate `search-input` id while the landing and results pills overlap during the first-search motion] → the overlap is a frame or two and `getElementById` returns the first, which is the pill that is leaving at worst. if the build finds this flaky, replace the id with a small ref registry (see alternatives).
- [clipboard blocked on an insecure origin or a denied permission] → reported inline with the manual fallback, tested with a rejecting mock.
- [local storage holds a huge or odd value] → parsed and trimmed on read, 8 items max, rendered as text only.
- [Cmd or Ctrl plus K clashes with a browser or screen reader key] → it is only taken on wide screens and outside open modals, and `preventDefault` is called only when focus actually moves. Chrome and Firefox use it for their address bar search, so on those it replaces that for the page. accepted, since the page is a search tool.
- [the recent list shows what someone looked up to anyone using the same browser profile] → it is on-device only, can be cleared in one press, and the proposal states it. [to confirm: whether a private-browsing hint is wanted. none planned.]

## Open Questions

- exact layout of the copy button and its status next to the hero Arabic on narrow and wide. settled with a look at the mockups in `docs/design/` in the build, and shown to Jimmy in the pr. no change to the specs.
