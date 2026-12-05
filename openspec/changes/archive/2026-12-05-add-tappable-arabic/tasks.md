# Tasks

## 1. Matching

- [x] 1.1 Add `resolve-arabic-link.ts`: the two lookups (cached per dictionary), `resolveArabicLink` with the tap rule, skipping single letters and the page's own word, and the word-by-word fallback for a phrase. verify unit tests on the fixture and on the real data (the book's note names `كَتَبَ`, an exact vowelled match, a shared spelling goes to search, a non-word stays plain, a phrase splits).

## 2. Linking in the app

- [x] 2.1 Add `useReadyDictionary` and teach `TextWithArabic` to render links (dotted underline, focus ring, real links, arabic still in the reading mode). verify component tests: a link opens the right address, bare mode shows no harakat and keeps the target, nothing links before the dictionary is ready.
- [x] 2.2 Use it in the meaning line and notes (`WordView`), "More meanings" and "Etymology". verify route tests: the note in `كِتَاب` links to `كَتَبَ`, following it opens that word with no callout and no recent search, a search link shows the results, and the page's own word is not a link.

## 3. Whole app

- [x] 3.1 Add the e2e: open `كِتَاب`, follow the note to `كَتَبَ`, check the heading has focus, on a phone and on a wide screen, with an axe check in both themes. verify `bun run e2e`.
- [x] 3.2 Run lint, typecheck, unit tests, the app build, e2e and `openspec validate add-tappable-arabic --strict`. verify all pass.

## Workflow follow-up

- check on a phone how many links show in a long etymology and whether the dotted underline reads as tappable without being busy.
- remove "tappable arabic words in text" from `docs/roadmap.md` once it ships, and archive this change after the pr is merged.
