# Tasks

branch `feat/add-view-motion` (stacked on the archive pr until it merges, then rebase onto main). each group is one commit (scope `app`) and works on its own. i propose each commit message and wait for your approval before committing. unit tests go next to the code, and the look and feel of the animations is checked by eye by you on a real phone (the last group).

## 1. Spike and motion base

- [x] 1.1 Spike: make one navigation (word to root) animate with React's `<ViewTransition>` under `BrowserRouter`, trying `navigate` with `useTransitions` first, then a small `startViewTransition` wrapper if needed. write the result in design.md decision 1 and settle its open question. verify the slide plays in chromium, and that with `document.startViewTransition` removed the navigation still works instantly.
- [x] 1.2 Add the reduced-motion rule for `::view-transition-*` in `src/app/styles/index.css` and the pure `navigationDirection` in `src/lib/` with tests (forward, back, same view, missing segments). verify the tests, and a component test that reduced motion adds no animation class.

## 2. Slide between views

- [x] 2.1 Wrap the narrow entry screen's `Frame` in a `<ViewTransition>` (chrome named so it stays still) and the wide right pane content in `WideTabs` as a `<ViewTransition>` keyed by the tab, with the direction as the transition type, so narrow slides the whole view and wide slides only the right pane. verify component tests for the direction on each segment change on narrow, only the right pane named on wide, and the segment, address and heading changing whether or not it animates.

## 3. Swipe

- [x] 3.1 Add `classifySwipe` in `src/lib/` (distance, sideways ratio, edge guard, no-view-in-that-direction) and a `useViewSwipe` hook with `touch-action: pan-y` on the entry area, used on narrow only. verify unit tests for each scenario in the spec: forward, back, no further view, scrolling not a swipe, edge start, sideways-scrolling content, the search pill, and a missing segment skipped.
- [x] 3.2 Add Playwright checks with touch: a swipe changes the view and the strip follows, a vertical scroll does not, an edge swipe does not, and wide screens ignore it. verify they pass.

## 4. Focus and scroll

- [x] 4.1 Add `useEntryFocus` and the `tabIndex={-1}` heading refs on the word, root, pattern and not-found views: scroll to top, focus the heading with `preventScroll`, skip on first load and while typing. verify component tests for open a result, switch views, not found, reload, and focus staying in the pill while results change.
- [x] 4.2 Add scroll restoration for results and entries (saved per history entry, restored after the rows render, nothing on reload) for the window and for the wide panes. verify tests for back to results at the same position, reload at the top, and back while results are still loading, and a Playwright check of the real back button.

- [x] 4.3 Make the narrow view strip and the wide root and pattern tabs sticky at the top of their scroller, on an opaque background, with the strip's transition name on the sticky wrapper so it stays still during a slide, and a scroll margin on the entry heading. verify a Playwright check that the strip stays at the top after scrolling on narrow and in the right pane on wide, and that the wordmark scrolls away.

## 5. Results and landing motion

- [x] 5.1 Add `ResultsSkeleton` (grouped rows at the real row height, with the loading message kept for screen readers) and a 150 ms fade-in when results change (a plain css animation, since a view transition lost letters, see design decision 7), using `startTransition` for the settled text. verify tests that the skeleton and the message show while loading, the error state still replaces it, and results change with no blank frame in the DOM.
- [x] 5.2 Add the landing to results transition: the pill moving from the landing position, the landing text fade and the round buttons fading and scaling in, all with the Web Animations API (a view transition lost letters, see design decision 3), run on the first search only. verify an e2e fast-typing test that no letter is lost during the transition (repeated runs), unit tests that the motion is skipped under reduced motion, and that typing, focus and the caret carry across.

- [ ] 5.3 Add the hover and press opacity response to the root and pattern chips and any other chip that is a link, only where hover is available, with no change to the focus ring. verify a component test that the chip classes are set, a check by eye with a mouse and on a phone that nothing sticks after a tap, and that reduced motion makes it instant.

## 6. Whole-app checks and docs

- [ ] 6.1 Run axe and the 320px check on the entry and results screens with the new structure, both themes, and add a keyboard check (strip arrow keys, focus after opening a result). verify they pass in CI.
- [ ] 6.2 Real phone check (you): swipe on iOS and Android, the edge back gesture, typing through the landing transition, and the slide on a low-end device. write what was tried and on what into design.md. update AGENTS.md if the structure changed. verify `openspec validate add-view-motion --strict` passes.
- [ ] 6.3 Run lint, typecheck, unit tests, the app build and e2e, as CI does. verify all pass.

## Workflow follow-up

- run the `spec-checker` agent on the finished change before archiving.
- archive with `/openspec-archive-change` once the pr is merged, and sync the specs.
- propose `add-learner-conveniences` (copy Arabic, wide shortcuts, recent searches) next.
- propose a change for tappable Arabic words in glosses, the "equivalent to" line and the detail rows (open the word's entry), separate from `add-learner-conveniences`.
