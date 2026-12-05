# Tasks

## 1. The mapping

- [ ] 1.1 Add `toSimpleTransliteration` in `src/lib/transliteration/` with the table from the design (capital-preserving, unknown characters pass through). verify a table test for every row, a test that `Ḏ Ḥ Ḡ` become `Dh H Gh`, and a test that plain ASCII is unchanged.
- [ ] 1.2 Add the real-data test: every transliteration in `lemmas.json` and every root's latin letters convert with no non-ASCII letter left. verify it passes on the committed data and would fail on an unmapped character.

## 2. State and display

- [ ] 2.1 Add the style state: the two styles, parse with a scholarly default, a provider that persists under `rhizai-transliteration-style`, and `useFormatTransliteration`. verify unit tests: parse falls back on missing or unknown values, storage failure works for the session, the formatter follows the style.
- [ ] 2.2 Route every display path through it: `<Transliteration>`, the strings in result rows, root and pattern lists, the root header's letters and the word header. verify route tests: on the real fixture a word shows `kitaab` under simple and `kitāb` under scholarly, a root shows its letters in simple, and the full reading mode is still the only one that shows any.

## 3. Settings

- [ ] 3.1 Add the Transliteration row to the Settings dialog (segments `kātib` and `kaatib`, below the other reading rows) and make the preview follow it. verify tests: the current style is pressed, choosing applies and saves, pressing the selected option keeps it, the preview shows `kaatib` under simple.

## 4. Whole app

- [ ] 4.1 Add e2e: choose simple, see it on a word, a root and a result row, reload and see it kept, and axe in both themes with simple on. verify `bun run e2e`.
- [ ] 4.2 Run lint, typecheck, unit tests, the app build, e2e and `openspec validate add-simple-transliteration --strict`. verify all pass.

## Workflow follow-up

- check on a phone that `2`, `3`, `H` and `DH` in a word read clearly, and that a screen reader reads the scholarly form, not the simple one.
- add "search by simple spelling" to `docs/roadmap.md` (`kitaab`, `3ilm`, `7ubb` finding words) and remove this item once it ships.
- archive after the pr is merged, and tidy `docs/design/dialogs-handoff.md` once all three setting changes have shipped.
