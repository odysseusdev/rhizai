# Tasks

## 1. Order a root's words (pure code)

- [x] 1.1 Add `src/lib/root-members.ts` with `orderRootMembers`, and `root-members.test.ts` covering: meanings before notes, basic verb first, non-verbs before other verbs, other verbs by pattern order, stable ties, a root with no basic verb, and an empty list. verify with `bun run test`.
- [x] 1.2 Add a test over the real `data/generated/` files that k-t-b starts with `كَتَبَ` and has writer, book and office in its first ten. verify with `bun run test`.

## 2. Root view

- [x] 2.1 Use `orderRootMembers` in `RootView` before the "Show all" slice, and change the row subtitle to transliteration, pattern template and part of speech, with no pattern meaning. verify in `root-and-pattern.test.tsx`: update the pattern-meaning assertions, and add a case for the order, the notes-behind-show-all rule and the part of speech in the subtitle.
- [x] 2.2 Run `bun run lint`, `bun run typecheck` and `bun run test`. verify all three pass, and the real-data test from 1.2 shows writer, book and office in the first ten for k-t-b.

## Workflow follow-up

- Run `/code-review` and the `spec-checker` agent before archiving.
- Archive the change and sync the `root-and-pattern-views` spec once merged.
