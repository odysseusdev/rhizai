# Tasks

## 1. Splitting and matching

- [x] 1.1 Add `clitics.ts` with the front and back lists, their English meanings, and `cliticSplits(key)` (every split with something taken off, the stem variants for ة, ى and the five nouns, a stem of at least two letters). verify unit tests for each list, the combinations, the stem variants and that nothing is returned for a short key.
- [x] 1.2 Add `clitic-match.ts`: `findCliticMatches(data, key)` (the best split per word, fewest letters taken off) and `findCliticSplitForLemma(data, key, lemmaId)`. verify unit tests on the fixture and on the real data (`بالكتاب`, `والكتاب`, `كتابها`, `وكتب`, `كتابتها`), and that `كتاب` and a non-word add nothing.
- [x] 1.3 Wire it into `searchDictionary`: only when there is no direct match, a new `attached` rank between exact and start-of-word, never `isExact`. verify the search tests (order, exact before attached before start, no `exactLemmaId`, harakat typed).

## 2. The callout

- [x] 2.1 Teach `SearchedFormCallout` the three wordings. verify component and route tests (start only, end only, both, no callout for the headword itself, and the existing form wording unchanged).

## 3. Whole app

- [x] 3.1 Add the e2e: search `بالكتاب`, find `كتاب`, open it, read the callout, and an axe check. verify `bun run e2e`.
- [x] 3.2 Run lint, typecheck, unit tests, the app build, e2e and `openspec validate add-clitic-search --strict`. verify all pass.

## Workflow follow-up

- check the callout wording on a phone and decide whether the short meanings read right.
- archive this change after the pr is merged.
