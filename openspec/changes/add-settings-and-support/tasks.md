# Tasks

## 1. Dialog sizes and shared pieces

- [x] 1.1 In `ui/dialog.tsx`, step the title and body sizes down to the design's, update the comment at the top, and check About and Attributions still read well. verify the existing dialog tests pass and the snapshot of classes in `ui-components.test.tsx` is updated on purpose.
- [x] 1.2 Add a shared `SegmentedControl` (label above, full-width toggle group, 44px segments, a selected option cannot be unselected). verify component tests: arrow keys and click change the value, pressing the selected option keeps it, each segment is at least 44px tall.

## 2. Menu and Support

- [x] 2.1 Change the menu popover to four rows (Settings, About, Support, Attributions & licence) with chevrons and no theme control, and wire the two new dialogs through `bottom-bar.tsx`. verify `menu-and-dialogs.test.tsx`: the rows are in that order, each opens its dialog, focus returns to the menu button on close, escape and outside tap still close the popover.
- [x] 2.2 Add the Support dialog: the Wikimedia card with the one filled button, the secondary line, and the GitHub Sponsors and Ko-fi buttons, all opening in a new tab. verify tests: the three links have the right addresses, `target` and `rel`, the donate button is the only filled one.

## 3. Settings

- [x] 3.1 Add the Settings dialog with the Appearance section (theme control on `useTheme`) and the "Settings are saved on this device." note. verify tests: choosing dark applies and persists, and it is the same state the theme provider tests already cover.
- [x] 3.2 Add the Reading section: `ReadingPreview` and the reading mode control on `useReadingMode`. verify tests: full shows harakat and transliteration, vowels hides transliteration, bare strips harakat, and changing the control updates the bottom bar button's name and the other way round.

## 4. About

- [x] 4.1 Rework the About dialog: "App version" with `v`, "Dictionary data" from the manifest, the "Source" heading, the two link buttons, the build-year copyright. verify tests: both versions match `package.json` and the manifest, the year matches the build year, both buttons open the right addresses in a new tab.

## 5. Whole app

- [x] 5.1 Add e2e for the menu and the four dialogs on a phone and a wide screen: open, close three ways, focus returns, a tall dialog scrolls inside the card, no sideways scroll at 320px, axe in both themes. verify `bun run e2e`.
- [x] 5.2 Run lint, typecheck, unit tests, the app build, e2e and `openspec validate add-settings-and-support --strict`. verify all pass.

## Workflow follow-up

- check the dialogs on a phone: sizes read well after stepping down, the segmented controls are easy to hit, the settings dialog scrolls cleanly.
- once merged, delete `docs/design/dialogs-handoff.md` and the screenshots if nothing in them is still owed to the next two changes, and archive this change.
- next changes: `add-arabic-display-settings` (font and size) and `add-simple-transliteration` (the simple scheme). add both to `docs/roadmap.md` now so they are not lost.
