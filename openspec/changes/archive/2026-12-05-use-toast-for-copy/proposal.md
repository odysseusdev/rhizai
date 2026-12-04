# Proposal

## Why

after pressing copy, a "Copied" line appears under the heading and pushes the page down, which reads as jarring. the message is useful but should not move the content.

## What Changes

- the message moves out of the page flow into a small floating chip (a toast) that rises from behind the search pill, stays a moment, and slides back. the button still swaps its copy icon for a check.
- the same chip carries the failure message, which stays longer.
- one app-wide chip, so other short confirmations can use it later. it only ever shows one message at a time.
- the chip is announced politely to screen readers, and does not move under reduced motion (it fades).

non-goals:
- no toast library. the chip is a small component of our own, since there is one message and one place.
- no new messages beyond the two copy ones. no stacking, actions or manual dismissal.

UX states and accessibility: success and failure both show. the message is announced through a live region that does not rely on the visual chip. the chip is not interactive, so it needs no focus handling and never covers the search pill's controls (it sits behind the bar and rises above it).

## Capabilities

### New Capabilities

### Modified Capabilities
- `copy-arabic`: the feedback requirement now describes the floating chip in place of the line under the heading.

## Impact

- `src/app/components/copy-button.tsx` (drops its own message line), `bottom-bar.tsx` (stacking only), new toast provider and chip, `app.tsx` and the test wrapper (provider), styles, and the copy tests (unit and e2e).
