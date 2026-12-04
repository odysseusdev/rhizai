# Proposal

## Why

the handoff asks for swipe between the word, root and pattern views, a slide when switching them, and a landing to results transition. none of it is built, so every switch is an instant cut, which feels abrupt and hides where you went. it also leaves two quieter gaps: a new view does not scroll to the top or tell screen reader users where they are, and results change with a hard swap and a "Loading…" flash.

## What Changes

- on narrow screens, swiping sideways moves between the word, root and pattern views in strip order. it does not fight horizontal scrolling or the phone's own edge-swipe back, and the tabs keep their arrow keys.
- switching between the word, root and pattern views slides the content in the direction of travel (about 280 ms). on wide screens the same slide applies to the root and pattern tab pane.
- the first search slides the centred landing pill down to its place in the bottom bar (with the Web Animations API, not a view transition, which lost typed letters) while the landing text fades, and the reading-mode and menu buttons fade and scale in (about 300 to 350 ms).
- results fade in over 150 ms when they change, and the loading state is a skeleton shaped like the results, not a text flash.
- opening a word, root or pattern scrolls to the top and moves focus to its heading, so screen readers announce it. going back to results puts the scroll position back where it was.
- clickable chips (the root and pattern chips on the word view, and any other chip that is a link) get a short hover and press response, a small opacity change, so they read as tappable.
- the tab strips (the narrow strip and the wide root and pattern tabs) stay at the top while an entry scrolls, so switching views never needs a scroll back up. the wordmark still scrolls away on narrow screens.
- every motion switches off under reduced motion, and where the browser cannot animate view changes the views simply switch instantly.

non-goals:
- no new package. the animation uses the browser's view transitions through React's own `<ViewTransition>`, which is already installed.
- no offline mode, no copy-to-clipboard, no keyboard shortcuts and no recent searches. those are a separate change (`add-learner-conveniences`) or parked.
- no tappable Arabic words inside text. Arabic words in the "equivalent to" line and in the open detail rows (for example ibn in the daughter entry) should open their own entry. that needs a lookup from the Arabic text to a lemma and a decision for words not in the dictionary, so it is its own change. it is separate from the copy behaviour for the open heading word. noted here so it is not lost.
- no change to the data, the search, or what any view shows.
- no merged source line on wide screens, which is a separate handoff gap.

UX states and accessibility: loading gets a skeleton in place of text, and the motion respects `prefers-reduced-motion`. the swipe is an extra way in, never the only way, since the tabs and links stay. focus moves to the heading on every entry change, and the live count on results stays polite.

## Capabilities

### New Capabilities
- `view-motion`: the slide between views, the landing to results transition, the results fade and skeleton, the hover response on clickable chips, and how all of it falls back under reduced motion and where view transitions are not supported.
- `navigation-focus`: where scroll and focus go when an entry or results screen opens, and scroll restoration on going back.

### Modified Capabilities
- `entry-navigation`: adds swiping between the views on narrow screens.

## Impact

- `src/app/components/view-strip.tsx`, `wide-tabs.tsx`, `entry-screen.tsx`, `frame.tsx`, `bottom-bar.tsx`, `results-view.tsx`, `src/app/routes/landing.tsx`, `search-results.tsx`, `src/app/styles/index.css`, and new hooks for swipe, focus and scroll restoration.
- the routes remount their own frame on each address today (one `Frame` per route element), which the transitions have to work with. see design.
- tests: unit tests for the gesture maths and the focus and scroll behaviour, component tests with reduced motion, and Playwright checks for swipe, focus after navigation and scroll restoration. the animations themselves are checked by eye on a real phone (see design).
