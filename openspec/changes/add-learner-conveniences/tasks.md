# Tasks

each group is a slice that works and is testable on its own. start from `main` on a new branch named for the change (`feat/add-learner-conveniences`). no new packages.

## 1. Copy Arabic

- [x] 1.1 Move the "harakat or not" rule into one helper beside `showsHarakat` in `src/app/state/reading-mode.ts` (`arabicForMode`) and use it in `Arabic`. verify the existing reading-mode and `arabic` tests still pass, plus a unit test for the helper in each mode.
- [x] 1.2 Add `copy-button.tsx`: copies `text` with the clipboard API, shows idle, copied and failed states in an always-present `role="status"` line, resets after 2 seconds, and clears its timer on unmount. verify component tests for success, a rejecting clipboard, a missing clipboard, repeated presses and the accessible name.
- [x] 1.3 Put the button beside the hero Arabic in `entry-header.tsx` for word, root and pattern, outside the heading, with a 44px target, so the wide right pane has its own. verify component tests that the copied text follows each reading mode and that a status does not carry to a new entry, and that heading focus on opening is unchanged.
- [x] 1.4 Playwright check: open a word, press copy, read the clipboard, in full and bare modes, and check the status text. verify `bun run e2e` passes for it.

## 2. Keyboard shortcuts

- [x] 2.1 Add `use-search-shortcut.ts` and mount it once in the app shell: Ctrl or Cmd plus K focuses the pill (id `search-input`) on wide screens, with the guards for composing, open modals and popovers and narrow screens, and no plain `/`. verify unit tests for each scenario in the spec, including that `/` does nothing.
- [x] 2.2 Handle Escape in `url-search-pill.tsx` on wide screens: clear the draft and blur, ignoring composing keys. add `aria-keyshortcuts` on wide. verify component tests for Escape with and without text and for the attribute on wide and narrow.
- [x] 2.3 Playwright check on a wide viewport: Cmd or Ctrl plus K focuses the pill from the entry and landing screens, Escape clears and leaves, and a narrow viewport does nothing. verify `bun run e2e` passes for it.

## 3. Recent searches

- [x] 3.1 Add `state/recent-searches.ts`: the 8-entry cap, add with a case, harakat and space insensitive dedupe, front-first order, and a zod-checked parse that trims bad data. verify unit tests for cap, dedupe, empty text, Arabic variants, and corrupt, non-array and oversized stored values.
- [x] 3.2 Add `recent-searches-provider.tsx` (read and write through `safe-storage.ts`, `recordSearch`, `clearRecents`) above the routes. verify provider tests for persistence across a remount and for blocked storage working for the session.
- [x] 3.3 Record a search from `entry-route.tsx` when a found entry opens with a non-empty `q`. verify route tests: a result opened from a search records it, an entry opened with no `q` and a not-found address record nothing, and a reload does not duplicate.
- [x] 3.4 Add `recent-searches-list.tsx` (heading, buttons with Arabic through `<Arabic>`, clear button, polite clear status, focus to the pill after clearing) and show it on the landing screen and the empty search screen. verify component tests for ordering, the reading mode, run-a-search, clear, and that the landing screen is unchanged with no history and the search screen keeps its empty state.
- [x] 3.5 Playwright check: search and open a result, return to landing, see it listed, run it again from the list, clear it, reload and see it gone. verify `bun run e2e` passes for it.

## 4. Sample word on the empty screen

- [x] 4.1 Change the sample in `frame.tsx` to بَحْث and baḥth and update the three assertions in `frame.test.tsx`. verify the frame tests pass for full, vowels and bare modes, and the old sample is gone from `frame.tsx` and the tests that assert the frame's sample. كَاتِب stays where it is a real dictionary entry in other tests and the Arabic component's own sample, which are unrelated.

## 5. Whole-app checks and docs

- [ ] 5.1 Run axe and the 320px check on the landing and search screens with a list, and on an entry with the copy button, in both themes. verify they pass in CI.
- [ ] 5.2 Update `AGENTS.md` for the new pieces (the shortcut rule and the recent searches storage), and the handoff's "open / later" only if it lists any of these. verify `openspec validate add-learner-conveniences --strict` passes.
- [ ] 5.3 Run lint, typecheck, unit tests, the app build and e2e, as CI does. verify all pass.

## Workflow follow-up

- self-review the diff with `/code-review`, and run the `spec-checker` agent on the finished change before archiving.
- archive with `/openspec-archive-change` once the pr is merged, and sync the specs.
- the tappable Arabic words change is still separate and still to be proposed.
