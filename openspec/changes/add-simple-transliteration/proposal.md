# Proposal

## Why

transliteration in the app is Wiktionary's scholarly scheme: macrons, dots under letters, `ʔ` and `ʕ`. it is exact, but a learner who has met Arabic through chat, apps or Duolingo reads `ḥabībī` slower than `Habibi` and cannot type `ʕ` at all. `add-settings-and-support` made room for it in Settings, and the handoff lists it as a reading setting. this adds a second, full "simple" scheme using ordinary keyboard characters, chosen in Settings. the table was checked letter by letter against Duolingo's (two letters differ from what was first proposed, both now follow Duolingo).

## What Changes

- Settings gets a **Transliteration** row in the Reading section, below Arabic text size (or below Reading mode if that change has not landed): two options labelled with their own example, `kātib` (scholarly, the default) and `kaatib` (simple).
- in simple, every transliteration the app shows is converted from the data by one mapping: long vowels doubled (`ā ī ū ō ē` to `aa ii uu oo ee`), the glottal stop and ayn as `2` and `3` (`ʔ ʾ` and `ʕ ʿ`), the hard letters in capitals (`ṣ ḍ ṭ` to `S D T`, `ẓ` to `DH`, `ḥ` to `H`), and the soft digraphs as lowercase (`ṯ ḏ š ḵ ḡ ž` to `th dh sh kh gh zh`). everything else is unchanged.
- it applies to the word, root and pattern headers, result rows, the root and pattern lists, and the root letters shown under a root: wherever the app shows a transliteration it holds as data. the reading preview follows it.
- it does not change prose that Wiktionary wrote, such as `(kataba)` inside a meaning or an etymology: those mix Arabic, Aramaic, Hebrew and other languages, and rewriting them would be wrong for most.
- the choice persists per device and falls back to scholarly.
- the reading mode still decides whether transliteration shows at all (full only).

non-goals:
- no change to the data or the pipeline: the conversion happens at display time from the scholarly text already shipped.
- no search by simple spelling (`kitaab`, `3ilm`, `7ubb`). search already folds macrons and dots, so `kitab` works today. typing the simple scheme is its own change, added to the roadmap.
- no per-screen styles, and no other schemes (such as ALA-LC or Buckwalter).
- no new dependencies.

UX states and accessibility: nothing async. the control is the segmented control Settings already uses (44px segments, named group, pressed state). a transliteration is Latin text that screen readers read today, so `2` and `3` would be read as the digits ("2ana" as "two ana"), and `kaatib` as an odd word. the Arabic next to it carries the real pronunciation, so the open question in the design is whether to hide the transliteration from screen readers (it is not hidden today).

## Capabilities

### New Capabilities
- `transliteration`: the two transliteration styles, the mapping from scholarly to simple, and where each applies.

### Modified Capabilities
- `settings`: a Transliteration setting, and a preview that follows it.

## Impact

- `src/lib/transliteration/` new pure mapping (shared, no dom) with a table test and a real-data test that every character in `lemmas.json` and the root letters is mapped. `src/app/state/` new style state, provider and storage key `rhizai-transliteration-style`. `transliteration.tsx`, `entry-header.tsx`, `result-row.tsx`, `root-view.tsx`, `pattern-view.tsx`, `word-view.tsx`, `frame.tsx`, `reading-preview.tsx`, `settings-dialog.tsx`, `src/lib/search/latin-root-letters.ts` (its caller, not the table).
- no dependencies, no data or pipeline change.
- tests: mapping tests, provider tests, settings tests, e2e for choosing simple and seeing it on a word page, a root page and a result row, and axe in both themes.
