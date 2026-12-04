# Proposal

## Why

on an unfolded foldable (a touch screen with the two-pane layout) the root and pattern pane looks like it should swipe, since it holds two views side by side in tabs, but swipe is switched off on wide screens. the reasoning was that wide screens are mouse and trackpad. the swipe code already ignores mouse input, so touch on a wide screen was never the problem.

## What Changes

- on the two-pane layout, a horizontal swipe on the right pane moves between its root and pattern tabs, the same way the tab does (same slide, same address change). it only works when both tabs apply.
- the left pane never swipes. it only ever holds one entry.
- touch and pen only. a mouse drag does nothing, and the tabs and their arrow keys stay.

non-goals:
- no swipe on the left pane, and no swipe that changes which word is open.
- no change to swiping on narrow screens.
- no new package.

UX states and accessibility: swipe is an extra way, never the only one (the tabs stay). there is no new loading, empty or error state. the existing rules for a deliberate swipe (sideways more than vertical, past a minimum, ignored at the screen edge, in fields and on sideways-scrolling content) apply as they do on narrow screens.

## Capabilities

### New Capabilities

### Modified Capabilities
- `entry-navigation`: the narrow-only swipe requirement no longer says swiping does nothing on wide screens, and a new requirement covers swiping the right pane.

## Impact

- `src/app/components/wide-tabs.tsx` (the swipe, a wrapper with `touch-pan-y`), tests beside it and in `e2e/swipe.spec.ts`.
- no change to `use-view-swipe.ts` or `classify-swipe.ts`.
