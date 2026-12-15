# Proposal

## Why

the "Words from this root" list on the root page is hard to follow. for k-t-b it opens with the rarest derived forms (form X, IV, VIII, VII) and bare "verbal noun of ..." notes, because the list is in the data's alphabetical order, and the words a learner wants (to write, book, writer, office, library) sit further down, behind "Show all". each row also carries a long pattern meaning ("to get done, as if it happened by itself"), which makes the rows busy. the design shows a short, clean list of the useful words.

the data has no frequency, so this cannot be a "common words" list. it can be a better order and a quieter row, using only what the data already says.

## What Changes

- the root list is ordered so words with a real meaning come first and words that only say "verbal noun of ..." (or another pointer note) come last, so they sit behind "Show all". within the meaningful words, the root's basic verb comes first, then nouns and adjectives, then the derived verbs (forms II to X) in form order.
- a row's subtitle is the transliteration, the pattern template and the part of speech, such as `kātib · فَاعِل noun`. the long pattern meaning is no longer in the root list. the pattern's meaning is still on the pattern page.
- the heading stays "Words from this root", since the order is not by how common a word is.
- no data, pipeline or schema change. the order is worked out in the app from what is already shipped. no new text is written: the part of speech is from Wiktionary, the template and the order of patterns are already in the app.

non-goals:
- no "common words" claim, no frequency, and no hand-picked list.
- no short pattern labels (`basic verb`, `the doer`). those would be new hand-written text, so they are left for their own change if they are missed.
- no change to the word rows in search results, the pattern page's example list, or the roots' own order in search.
- no change to how many words show before "Show all" (10).

UX states and accessibility: the list already has its empty case (a root always has members), "Show all" and "Show fewer" with `aria-expanded`, and the highlighted current word, which stays. row height and touch targets are unchanged (the rows get shorter in text only). the part of speech and the pattern template are plain text in the row's link name, so a screen reader reads the same things in a shorter line. no loading or error change.

## Capabilities

### New Capabilities

none.

### Modified Capabilities
- `root-and-pattern-views`: the order of the words of a root, and what a root row's subtitle shows.

## Impact

- `src/lib/` new pure function that orders a root's members, with a unit test (including a check against the real data that the first pattern is the basic verb).
- `src/app/components/root-view.tsx` uses it and drops the pattern meaning from the subtitle. `src/app/routes/root-and-pattern.test.tsx` updated.
- no dependencies, no data, schema or pipeline change. `docs/roadmap.md` is untouched.
