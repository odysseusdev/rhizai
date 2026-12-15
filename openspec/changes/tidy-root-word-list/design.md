# Design

## Context

see proposal.md for why. what is there today:

- `RootView` (`src/app/components/root-view.tsx`) takes `root.memberIds` as the data gives them (alphabetical by headword, from `buildRootEntries`), shows the first `ROOT_WORDS_SHOWN` (10) and a "Show all" button for the rest. each row is a `ResultRow` with the first plain meaning as its title (`plainGloss`), and a subtitle of transliteration, pattern template and the pattern's curated meaning.
- `splitGlosses` and `plainGloss` (`src/lib/split-glosses.ts`) already tell a plain meaning from a pointer note. a word whose glosses are all notes falls back to its first note as its title, which is the "verbal noun of ..." rows in the screenshot.
- `data/generated/patterns.json` is written in the order of `data/curated/patterns.json`: the verb forms I to X first (`فَعَلَ`, `فَعَّلَ`, ... `اِسْتَفْعَلَ`), then the noun patterns. the generated `Pattern` type has no verb form field.
- for k-t-b (27 words) that gives 16 or so words with a plain meaning, and 11 notes-only words. the notes-only words are mostly masdars of derived forms with no pattern.

## Goals / Non-Goals

**Goals:**
- a pure function that orders a root's member ids, in `src/lib/` with unit tests.
- the order is stable and uses only data already shipped.

**Non-Goals:**
- no new data, no pipeline or schema change, no frequency proxy.
- no change to `base-word-of-root.ts` or search, which use `memberIds` as they are.

## Decisions

**1. Order at display time, not in the pipeline.** a new `orderRootMembers(data, memberIds): number[]` (new, `src/lib/root-members.ts`, shared pure code) returns a sorted copy, and `RootView` calls it before slicing for "Show all". `root.memberIds` stays as the data has it, so search, `base-word-of-root.ts` and the committed `data/generated/` files do not change and the pipeline's byte-identical rule is not touched.
- alternative: sort in the pipeline when writing `roots.json`. rejected, since it changes a committed generated file and other code reads that order (`baseWordOfRoot` falls back to `memberIds[0]`), so it would change behaviour outside this view.

**2. The sort key, in order:**
1. a word with a plain meaning (`splitGlosses(glosses).meanings.length > 0`) before a word with only notes.
2. the basic verb first (see decision 3). a root with no verb simply has none first.
3. then words that are not verbs, in the data's order.
4. then the other verbs, by pattern id (the table is in form order), verbs with no pattern last.
5. ties keep the data's order (a stable sort on the original index).

nouns come before the derived verbs on purpose. the first draft of this order put every verb first, which pushes `book` and `library` behind "Show all" for k-t-b. this puts writer, book and office inside the first ten for k-t-b, with library just after (11th). [to confirm: Jimmy, this differs a little from "basic verb, then derived forms, then noun patterns" in the option chosen. one line in the sort key to change.]

**3. "Basic verb" uses the rule the app already has.** the generated `Pattern` has no verb form, so the function picks the verb with the fewest letters (form I is the shortest), ties to the one listed first. this is the same rule `baseWordOfRoot` uses for opening a root on a wide screen, so the two agree. it is repeated in the new file as a small helper, not shared, so `base-word-of-root.ts` is not touched (a refactor would be its own change). the other verbs are ordered by pattern id, since the pattern table is curated in form order, and a verb with no pattern goes after them.

**4. A quieter row.** the subtitle is `transliteration`, the pattern template in the pattern colour, and the part of speech via `partOfSpeechName` (so `adj` reads as `adjective`), in that order. the template keeps its `<Arabic size="inline">` use, so the reading mode still applies. the pattern's curated meaning is not used in this row. a word with no pattern shows the transliteration and part of speech only. the same part of speech text is shown in the search rows already, so the app reads the same in both places.

**5. Nothing else moves.** `ROOT_WORDS_SHOWN`, the heading, "Show all" and "Show fewer", the highlight of the current word and the direction of the slide are untouched. a highlighted current word that is now behind "Show all" is not scrolled into view or expanded by this change. [to confirm: whether a current word beyond the first 10 should open the list. today it can already be there, since the order was alphabetical.]

### UI copy

no new strings. the part of speech uses the names the app already has (`noun`, `verb`, `adjective`).

## Risks / Trade-offs

- [the shortest verb is not always form I] → it is the rule the app already uses for roots, and a test on the real data checks k-t-b starts with `كَتَبَ`.
- [the current word may land behind "Show all"] → it could before too. flagged above as a follow-up, not fixed here.
- [a notes-only word that is the useful one for a root, such as a masdar that is the common word] → it is still listed, only later, and its title still falls back to its note.
- [the sort runs on every render of a root with a big member list] → roots are tens of words, and no memoising until measured.
