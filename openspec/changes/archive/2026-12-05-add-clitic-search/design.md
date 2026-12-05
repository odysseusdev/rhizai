# Design

## Context

search looks a normalised query up in `data.forms` (293,791 keys, sorted) for an exact match, then for keys that start with it. probing the real data: `كتاب` and `كتابه` are keys, but `بالكتاب`, `والكتاب`, `كتابها`, `وكتب` are not. wiktionary lists attached forms only by accident.

## Decisions

1. **at query time, in `src/lib/search/`.** every attached form added to `forms` would multiply a 3 MB search budget many times over, and needs a data rebuild. splitting a query costs a few hundred object lookups.
2. **only when nothing matches directly.** if the query is a headword or a form, it is never split. many real words start with a particle letter (`كِتَاب`, `بَيْت`, `وَلَد`, `لَبَن`, `فِيل`), and splitting them would add noise such as `تَاب` for `كتاب`. partial matches (the query is only the start of a word) do not stop splitting, since a whole attached word is more likely than a chance start.
3. **the stem has to match exactly.** a stripped stem is looked up exactly, never by prefix. splitting a half-typed word would list every word that starts with what is left. so nothing appears for `والكتا` until the stem is whole, which is the same as the dictionary's own words today.
4. **new ranks between exact and start-of-word.** `MATCH_RANK`: exactHeadword 0, exactForm 1, attachedHeadword 2, attachedForm 3, prefixHeadword 4, prefixForm 5. an attached match is never `isExact`, so `exactLemmaId` stays unset and an entry is never opened on a guess. within a rank, the word that needed the fewest letters taken off comes first. when several splits reach the same word, the one that leaves the word's own spelling wins, then the one that took off the fewest letters. found while checking against the real data: without this order, short chance stems (`تاب` from `كتابها`) listed above `كِتَاب`.
5. **splits.** front: an optional conjunction (`و`, `ف`), then at most one of `ب`, `ك`, `ل`, `ال`, `بال`, `كال`, `لل`, or `س`. back: one of `ي ني نا ك كما كم كن ه ها هما هم هن`, or nothing. a split with nothing taken off is dropped, since the direct lookup already covers it. a stem has at least two letters, and three when letters came off both ends, since short stems there are mostly chance.
6. **letters a pronoun hides.** after a pronoun: a stem ending in `ت` is also tried as `ه` (the key for `ة`, because the shared normalisation folds ة to ه), a stem ending in `ا` is also tried as `ي` (the key for `ى`), and a stem ending in `و` is also tried without it (`أَبُوهُ`, `أَخُوهُ`).
7. **the callout works the split out again.** the callout only has the search text and the word, so a shared function finds the split that reaches that word. it lives beside the matcher so the results and the callout cannot disagree.
8. **result rows are unchanged.** an attached match has no form label, so its subtitle is the usual part of speech. the explanation is on the entry.

## Callout wording (needs a look)

the existing callout reads: You searched كاتبون, the plural. new, in the same voice:

- start only: You searched بالكتاب, the word with "in the" at the start.
- end only: You searched كتابها, the word with "her" at the end.
- both: You searched وكتابها, the word with "and" at the start and "her" at the end.

meanings used: `و` and, `ف` so, `ب` in, `ك` like, `ل` for, `س` will, `ال` the (so `وبال` is "and in the", `لل` is "for the"). pronouns: `ي` my or me, `ني` me, `نا` our or us, `ك` your or you, `كم` `كن` `كما` your or you, `ه` his or him, `ها` her, `هم` `هن` `هما` their or them. a few of these are looser than a grammar book (`ب` is also "with") to keep the line short.

## Risks

- a word may be reached through a split that is grammatically wrong but spelled the same (`ك + تاب` is blocked by decision 2, but `ب + يت` can still reach a word for a query that is a different word the dictionary lacks). only a real stem is ever shown, below direct matches, and the callout says what was assumed, so a learner can tell.
- the real dictionary has verb forms with `ـنا` and similar already, so some pronoun cases are found directly. those are unchanged.
