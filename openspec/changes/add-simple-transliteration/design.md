# Design

## Context

transliteration reaches the screen in three ways: `<Transliteration>` (hides it unless the reading mode is full), plain strings built in `result-row.tsx`, `root-view.tsx` and `pattern-view.tsx` (which check `showsTransliteration` themselves), and `latinRootLetters`, which already spells root letters with `th kh sh dh gh` but `ḥ ṣ ḍ ṭ ẓ ʾ ʿ`. the data holds `transliteration` on lemmas only, in the scheme of the real file: a survey of all 31,321 words found these non-ASCII letters: `ā ī ū ō ē ʔ ʕ ḥ š ṭ ṣ ḵ ḡ ḍ ṯ ḏ ẓ ž`, a few `ʾ ʿ`, and three capitals (`Ḏ Ḥ Ḡ`, names). See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- one pure function turns scholarly text into simple, and every display path goes through one hook, so a new place that shows transliteration cannot forget the setting.
- the function is proven complete against the real data, not only a table of examples.

**Non-Goals:**
- converting free text, searching by the simple scheme, or storing a second scheme in the data.

## Decisions

1. **Convert at display time with a pure function.** `toSimpleTransliteration(text)` lives in `src/lib/transliteration/` (shared, no dom) and maps character by character over the decomposed-safe text. the data stays scholarly, which is exact, search already folds it, and a future scheme costs a table, not a data refresh. alternative: a second field in the data, rejected because it doubles a 7 MB file for something derivable.
2. **The mapping is one table, in this order of rules:** multi-character results are fine (`ẓ` to `DH`), a capital letter in the source keeps a capital (so `Ḏ` becomes `Dh`, and `Ḥ` becomes `H`), and any character not in the table passes through unchanged. hard letters are capitals because Duolingo and chat Arabic write them that way, soft digraphs stay lowercase.

   | scholarly | simple |
   |---|---|
   | ā ī ū ō ē | aa ii uu oo ee |
   | ʔ ʾ ’ | 2 |
   | ʕ ʿ ‘ | 3 |
   | á í ú | a i u |
   | ḥ | H |
   | ṣ ḍ ṭ | S D T |
   | ẓ | DH |
   | ṯ ḏ š ḵ ḡ ž | th dh sh kh gh zh |

   the survey of the real file found curly quotes standing for hamza and ayn (`’arnūb`, `ʔanwā‘`) and one name with stress accents (`al-mámlaka l-muttáḥida`), so the table covers them too. the plain apostrophe `'` passes through.
3. **One hook for every display path.** `useTransliterationStyle()` gives the style, and `useFormatTransliteration()` gives a function that applies it. `<Transliteration>` uses it for its children, and `result-row`, `root-view`, `pattern-view` and the root letters line call it for the strings they build. `latinRootLetters` stays as it is: its output (`ʾ`, `ʿ`, `ḥ`...) is scholarly input to the same function, which already covers every character it can produce.
4. **State like the other reading settings.** a provider holds the style, persists it with `safe-storage.ts` under `rhizai-transliteration-style`, and falls back to scholarly on a missing or unknown value. there is no before-paint script: the style only affects text React renders after load, so nothing flashes.
5. **The option labels are examples.** the two segments read `kātib` and `kaatib`, as the handoff has them, so the setting explains itself. both are Latin text, not Arabic. the preview's sample word is الْعَرَبِيّ (`al-ʿarabī` or `al-3arabii`), chosen because it shows the ayn and a long vowel, and its joined letters, shadda and marks show the difference between fonts well.
6. **Completeness is a test, not a promise.** a real-data test runs every `transliteration` in `lemmas.json` through the function and fails on any letter that is neither ASCII nor a character the table deliberately leaves (none), so a data refresh that brings a new letter fails loudly. a second test checks the root letters line the same way.

## Risks / Trade-offs

- [`DH`, `TH`-style capitals read oddly in a name with a real capital] → three words, and the result is still a correct spelling, only the capital is doubled in meaning. accepted by Jimmy.
- [digraphs are ambiguous: `sh` could be ش or س then ه] → this is how chat Arabic works, and what Duolingo's table does.
- [digits in a transliteration confuse screen readers] → the visible transliteration is hidden from them and the scholarly reading is offered instead (see decisions).
- [the scholarly text inside Wiktionary prose stays scholarly] → deliberate, and said in the setting's help text so the mix is not a surprise.

## Open Questions

- decided: screen readers get the scholarly reading whichever style is shown. the visible transliteration is `aria-hidden` and a visually hidden (`sr-only`) scholarly text sits beside it, so the digits in the simple style are never read out.
- whether the setting's help line should mention that text written by Wiktionary keeps its own spelling. a short note under the control is cheap, and the wording is for Jimmy to approve when the settings change is applied.
