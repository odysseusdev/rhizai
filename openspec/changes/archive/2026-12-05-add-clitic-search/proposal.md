# Proposal

## Why

in real arabic text most words arrive with something attached: a conjunction or preposition at the front (`وَ` and, `بِ` in, `الـ` the) and a pronoun at the back (`ـهَا` her, `ـنَا` our). search only knows the forms wiktionary happens to list, so `بالكتاب`, `والكتاب`, `كتابها` and `وكتب` find nothing, even though `كتاب` and `كتب` are in the dictionary. a learner who copies a word from a text gets "no results" for a word the app has.

## What Changes

- an arabic query that matches no word or form exactly is also tried with attached particles and pronouns taken off. when the stem left over is a real word or form in the dictionary, that word is a result.
- a match like this ranks below a direct match and above a partial one, and never counts as the exact match, so it is always shown in a list and never opens an entry on its own.
- when a user opens a word they reached this way, the searched-form callout says what was attached, for example: You searched بالكتاب, the word with "in the" at the start.
- no data change and no pipeline change. the stripping happens in the search code, which is shared and pure.

non-goals:
- no spelling rules beyond `ة` before a pronoun, `ى` before a pronoun and the five nouns (`أَبُوهُ`). no full morphological analysis.
- no stripping of the verb prefixes and endings of conjugation (`يَـ`, `ـُونَ`). wiktionary already lists those forms.
- no change to english search.
- no stripping while the user is still typing a partial word: a stem has to match exactly.

UX states and accessibility: no new states. the callout is text in the existing callout, so it is announced as before.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dictionary-search`: attached particles and pronouns are taken off a query that has no direct match, and rank in the result order.
- `word-view`: the searched-form callout says what was attached.

## Impact

- new `src/lib/search/clitics.ts` (the lists and the splitting) and `clitic-match.ts` (looking the stems up), `search-dictionary.ts` (adds the matches), `rank-results.ts` (a new rank), `searched-form-callout.tsx` (the wording), and their tests, unit and e2e.
- the new wording in the callout is proposed in design.md and needs a look before it ships.
