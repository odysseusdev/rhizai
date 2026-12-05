# Proposal

## Why

a word's page mentions other words all the time: "plural of كِتَاب", "verbal noun of كَتَبَ", and an etymology that names half a dozen. today that arabic is shown but dead, so a learner who wants to know what `كَتَبَ` means has to retype it in the search pill. on the real data, 26% of words have arabic in their glosses and 12,439 of 15,296 etymologies name arabic words, and about 77% of those are words the dictionary has.

## What Changes

- arabic mentioned in a word's meaning line, the notes under it, "More meanings" and "Etymology" becomes a link when the dictionary has that word.
- where a tap goes:
  1. the text, with its vowels as written, is exactly one word's spelling: open that word.
  2. otherwise its spelling without vowels is exactly one word: open that word.
  3. otherwise (several words share it, or it is only an inflected form): open the search results for that text, the same list as typing it.
  4. no match: it stays plain arabic.
- a phrase that does not match as a whole is tried word by word.
- single letters are not linked, and a word's own spelling on its own page is not.
- links look like a dotted underline in the text colour, so nothing new in the palette. they are real links, so they work with the keyboard and screen readers, and the arabic still follows the reading mode.
- the meaning line and notes also show their arabic in the arabic face, as the rows already do. they were plain text before.

non-goals:
- no links in result rows, root or pattern lists, or the forms row: those rows are already links.
- no new data and no pipeline change. it uses the dictionary the app already has.
- no linking of transliteration or of english words.
- no preview on hover or long-press.

UX states and accessibility: before the dictionary has loaded, nothing links (the text shows as it does now). inline links in text are exempt from the 44px target rule, and the underline means a link is not shown by colour alone.

## Capabilities

### New Capabilities

### Modified Capabilities
- `word-view`: arabic in a word's meaning, notes, more meanings and etymology links to the word it names.
- `entry-navigation`: following one of those links opens the word, or the search results, like choosing a result.

## Impact

- new `src/lib/resolve-arabic-link.ts` (matching, with tests on the real data), `text-with-arabic.tsx` (links), `word-view.tsx`, `more-meanings-row.tsx`, `etymology-row.tsx` (pass the dictionary), `dictionary-provider.tsx` (a small hook to read it if ready), and their tests, unit and e2e.
