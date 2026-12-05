# Design

## Context

`TextWithArabic` already cuts a string into arabic and other runs and is used by "More meanings" and "Etymology". the meaning line and notes in `WordView` are plain strings. on the real data, of 20,704 etymology runs of two letters or more, 15,969 are in the dictionary: 10,021 match exactly one headword with their vowels as written, 1,793 match several headwords with that spelling, and 4,155 match none with vowels (a bare spelling, or an inflected form).

## Decisions

1. **a pure resolver in `src/lib/`.** `resolveArabicLink(data, text, fromLemmaId)` returns a word, a search, or nothing. it needs no dom, so it is tested on the real data. it builds two lookups once per dictionary (exact spelling with vowels, and normalised spelling of each headword) and keeps them in a `WeakMap` keyed on the dictionary.
2. **the tap rule is tiered**, so the common case is one tap to the word: exact vowelled headword, then unique own spelling, then search results for the text, then plain. the search fallback reuses the page learners already know instead of inventing a chooser.
3. **a phrase falls back to words.** runs keep single spaces, so a phrase stays one run. when the whole run does not resolve, each word is resolved on its own and the spaces stay plain text. this keeps "فَعَلَ يَفْعُلُ"-style text useful.
4. **skipped on purpose.** a run of one letter (7,776 of the etymology runs, such as letter names) and the page's own word. a search target is also skipped when every word it would list is the page's own word.
5. **the links carry no search text.** `wordPath(id)` with no `q`, so the opened word shows no "You searched" callout and nothing is recorded as a search. a search link is `/search?q=text`, which the draft follows as any outside change.
6. **how the components get the dictionary.** `TextWithArabic` takes optional `data` and `fromLemmaId`. `WordView` already has the dictionary and passes it. the two detail rows read it with a small `useReadyDictionary` hook that returns the data once loaded and nothing before, so a row never waits on it and the text shows as before until it is ready.
7. **look.** a dotted underline with `underline-offset-4`, solid on hover, in the text colour, and the existing focus ring. no colour is added, which keeps contrast the same as the surrounding text. inline links are exempt from the target-size rule.
8. **the meaning line and notes move to `TextWithArabic`**, so their arabic gets the arabic face and follows the reading mode like the rest. this is a small visible change beyond links, and the proposal says so.

## Risks

- **wrong word on a tap.** a bare spelling that matches one headword may be a different word than the text meant. the tiers prefer exact vowelled matches, and the destination is a normal word page, so a wrong tap costs one back.
- **a lot of links in a long etymology.** only runs that resolve are links, and the dotted underline is quiet, but it is worth looking at on a phone before release.
- **the first resolve builds two maps over about 31,000 words**, which is a few milliseconds once.
