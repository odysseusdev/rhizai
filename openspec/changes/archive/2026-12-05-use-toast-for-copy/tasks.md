# Tasks

## 1. Toast chip

- [x] 1.1 Add a toast provider and chip (`toast-provider.tsx`): one message at a time, a polite live region outside the chip, the chip positioned behind the bottom bar and rising above it, fading under reduced motion, and the bar sitting above it. verify unit tests for show, restart on a second show, timed hide, dismiss, and the live region text.
- [x] 1.2 Move the copy message to the toast in `copy-button.tsx` (remove the line under the heading, keep the icon swap, dismiss on a new entry) and mount the provider in `app.tsx` and the test wrapper. verify the copy tests and the route tests that read the message still pass, updated to look for the chip.
- [x] 1.3 Update the copy e2e: the chip shows "Copied" and the failure text, nothing shifts (the heading's position is unchanged), it goes away, and axe and the 320px check pass in both themes with the chip visible. verify `bun run e2e` passes for it.
- [x] 1.4 Run lint, typecheck, unit tests, the app build, e2e, and `openspec validate use-toast-for-copy --strict`. verify all pass.

## Workflow follow-up

- check by hand on a phone: how the chip rises from behind the pill, and that it clears the keyboard-free bar.
- archive with `/openspec-archive-change` once the pr is merged, and sync the specs.
