# Tasks

## 1. Swipe on the right pane

- [x] 1.1 In `wide-tabs.tsx`, wrap the two-tab layout in a `touch-pan-y` area and use `useViewSwipe` with `adjacentView` over root and pattern, calling the same navigation the tabs use. enabled only when both tabs apply. verify component tests: swipe forward and back change the address, the ends and a lone tab do nothing, a mouse drag does nothing, and the left pane does nothing.
- [x] 1.2 Update the wide-screen swipe e2e in `e2e/swipe.spec.ts`: a swipe on the left pane is still ignored, and a swipe on the right pane moves root to pattern and back, with the tab following. verify `bun run e2e` passes for it.
- [x] 1.3 Run lint, typecheck, unit tests, the app build and e2e as CI does, and `openspec validate add-split-swipe --strict`. verify all pass.

## Workflow follow-up

- check by hand on a real foldable (Jimmy): swipe feel on the unfolded layout, and nothing fighting the system back gesture.
- archive with `/openspec-archive-change` once the pr is merged, and sync the specs.
