# Tasks

## 1. State and styles

- [x] 1.1 Add `@fontsource/amiri` (its arabic 400 and 700 files, declared in `index.css`), and note the bundle size change from `bun run build:app` in the pr. verify `bun run test` (fonts test) and the build.
- [x] 1.2 Add `arabic-display.ts` (the two value lists, labels, storage keys, parse functions with defaults Noto and Standard) and its provider, which saves to storage and sets `data-arabic-font` and `data-arabic-size` on `<html>`. verify unit tests: parse falls back on missing or unknown values, storage failure still works for the session, the attributes follow the choice.
- [x] 1.3 In the styles, add the Amiri face (declared by the app at 90% with a 1.8 line height for text that shows marks, measured and noted in a css comment; a 100% twin for the search field), the `html[data-arabic-font]` swaps for `--font-arabic` and `--font-field`, the `--arabic-scale` values, and the four arabic size utilities that use it. verify the styles test and that `<Arabic>` classes still resolve at Standard exactly as today.
- [x] 1.4 Extend the before-paint script in `index.html` to set both attributes, with a test that its keys and values match `arabic-display.ts`. verify a reload with Amiri and Larger saved starts in both.

## 2. Settings

- [x] 2.1 Add the "Arabic font" and "Arabic text size" rows to the Settings dialog, below Reading mode. verify tests: the current choice is pressed, choosing applies and saves, pressing the selected option keeps it, and the preview's arabic changes class with the setting.

## 3. Whole app

- [x] 3.1 Switch `<Arabic>` to the new utilities, and make the search field and reading-mode button glyph follow the chosen face only, at their current fixed size. verify tests and e2e: nothing else uses a fixed arabic size, and those two measure the same at Standard and Larger.
- [x] 3.2 Add e2e: choose Amiri and Larger, reload and see both kept, no sideways scroll or clipped text at 320px on a word with an open etymology, and axe in both themes with Amiri and Larger on. verify `bun run e2e`.
- [x] 3.3 Run lint, typecheck, unit tests, the app build, e2e and `openspec validate add-arabic-display-settings --strict`. verify all pass.

## Workflow follow-up

- check on a phone: Amiri and Larger read well, dots and harakat stay clear, the preview matches the page, nothing clips in the tab strip or rows, and the search field and mode button look the same at every size.
- check Amiri by eye against Noto on the preview, a header and a result row: it is drawn at 90% with a 1.8 line, so confirm it neither feels too big nor too small and that its marks no longer touch the lines around them.
- archive this change after the pr is merged, and tidy `docs/design/dialogs-handoff.md` once the transliteration change has shipped too.
