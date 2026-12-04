# Proposal

## Why

three small things a learner does all day still take too many steps. getting an Arabic word into a flashcard app or a message means selecting it by hand, on a screen where the vowel marks make selecting fiddly. getting back to the search box on a wide screen means reaching for the mouse. and a word looked up yesterday has to be typed again. `add-view-motion` parked all three for this change.

## What Changes

- **copy Arabic.** the big Arabic word at the top of a word, root or pattern view gets a copy button. it copies the word exactly as the reading mode shows it (bare mode copies without harakat). a short "Copied" status confirms it, and a failure says what to do instead.
- **wide-screen shortcuts.** on wide screens, Ctrl or Cmd plus K moves focus to the search pill, and Escape in the pill clears it and leaves it. neither runs on narrow screens. there is no single-key shortcut, so nothing can fire while someone is typing.
- **search word on the empty screen.** the sample Arabic word on the "Nothing here yet" screen (shown on the empty search screen and before an entry loads) changes from كَاتِب (writer) to بَحْث (baḥth, "search"), so it fits the screen's job.
- **recent searches.** the last 8 searches that led to an opened word, root or pattern are remembered on the device. they show as a list on the landing screen and on the empty search screen, tapping one runs that search again, and a button clears the list.
- no change to search, the data or what any view shows.

non-goals:
- no new package. the clipboard is the browser's own, and feedback is an inline status, not a toast library.
- no copy button on result rows, in glosses, or for transliteration or English. only the heading Arabic.
- no shortcuts for tabs, copying or anything else, and no plain `/` key. no shortcuts on narrow screens.
- no recent searches dropdown under the pill, no sync across devices, no history of entries opened without a search.
- no tappable Arabic words inside text. that is its own change (see `add-view-motion` follow-ups).
- no saved words or anki export (still under "open / later" in the handoff).

UX states and accessibility:
- copy: success and failure both have a message in a polite live region. the button has an accessible name that names the word, and a 44px target.
- shortcuts: only a modifier shortcut (Cmd or Ctrl plus K) and Escape inside the pill, so WCAG 2.1.4 (single character keys) does not apply and no switch is needed. the pill exposes `aria-keyshortcuts`.
- empty screen sample: still Arabic through `<Arabic>` and `<Transliteration>`, same size and reading-mode behaviour.
- recent searches: empty state (the list is left out on landing, the existing empty state covers the search screen), a clear button, and the list uses real buttons in a real list. stored text is shown as text, never as markup. if storage is blocked the list is just empty and the app carries on.

## Capabilities

### New Capabilities
- `copy-arabic`: the copy button on entry headings, what it copies, and its success and failure feedback.
- `keyboard-shortcuts`: the wide-screen Cmd or Ctrl plus K and Escape shortcuts, and when they run and when they do not.
- `recent-searches`: what is remembered, how it is shown on landing and the empty search screen, and how it is cleared.

### Modified Capabilities
- `app-layout`: the empty state's sample word is بَحْث (baḥth), the Arabic for "search".

## Impact

- `src/app/components/entry-header.tsx` (copy button), `frame.tsx` (the sample word) and `frame.test.tsx`, `search-pill.tsx` and `url-search-pill.tsx` (Escape, `aria-keyshortcuts`), `src/app/routes/landing.tsx` and `search-results.tsx` (the list), `entry-route.tsx` (records a search when an entry opens).
- new: a copy button component and hook, a global shortcut hook, a recent-searches state module with its provider, a recent-searches list component. all in `src/app/`. nothing in `src/lib/` or `pipeline/`.
- storage: one new local storage key (recent searches), through `safe-storage.ts`.
- tests: unit tests for the list logic and the shortcut rules, component tests for the button and list, Playwright checks for each flow.
