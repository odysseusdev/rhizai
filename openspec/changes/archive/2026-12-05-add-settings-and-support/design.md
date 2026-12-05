# Design

## Context

the menu popover (`menu-popover.tsx`) holds a theme toggle group, a divider, About and Attributions. dialogs are shadcn on Base UI (`ui/dialog.tsx`), opened from `bottom-bar.tsx` through a `MenuDialog` union. theme and reading mode live in their own providers and both already persist through `safe-storage.ts`. About reads the app version from `package.json` and the data date from the pipeline manifest. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- one place (Settings) that later settings add rows to, with a preview that already reads the shared reading-mode state.
- all four dialogs share one set of sizes.

**Non-Goals:**
- the font, size and transliteration settings. the preview and the reading section are shaped so they drop in, nothing more.

## Decisions

1. **Reuse the existing providers, add no new state.** the theme control and reading-mode control in Settings call `useTheme` and `useReadingMode`, the same hooks the old popover control and the bottom bar button use. that gives "one setting, two controls" for free. alternative: a combined settings store, rejected because it would move working, tested state for nothing.
2. **Segmented control from the existing `ToggleGroup`**, as the popover's theme control already does, in a small shared `SegmentedControl` component (label above, full width, 44px segments). Settings uses it for theme and reading mode, and the later changes reuse it. radio-group semantics are not needed: each is a single choice and `ToggleGroup` with one pressed item already works in the app (a pressed-again guard keeps one selected).
3. **Preview is its own component** (`ReadingPreview`) that renders `<Arabic>`, `<Transliteration>` and the meaning through the real components. it follows the reading mode with no extra logic, and the later font, size and transliteration changes apply to it with no edits. the sample is `كَاتِب`, `kātib`, "writer, author", as in the design.
4. **Dialog sizes live in `ui/dialog.tsx`.** the design is smaller than what the file has today (its header comment says it rounded the original sizes up): title one step down from `text-xl`, body one step down from `text-base`, using tailwind's scale only. one edit there changes all four dialogs, and the comment at the top is updated. the exact steps are confirmed against the screenshots on a phone before the change is called done. section headings are small uppercase muted labels as the design describes.
5. **Menu rows are `Button variant="ghost"`** with a trailing chevron, as About and Attributions are today. Settings and Support use the same pattern. the `MenuDialog` union gains `"settings"` and `"support"`.
6. **About's year comes from the build.** a `define` constant from the vite config (the current year at build time) rather than `new Date()` at runtime, so the line cannot change under a user mid-session and tests stay stable. versions display as `v` plus the semver, and the data date as `yyyy.mm.dd` straight from the manifest.
7. **External links use the existing `ExternalLink` for text and a button-styled variant for the link buttons.** both open in a new tab with `noopener` and say so to screen readers. the Support donation button is the only `default` (filled) button in any dialog.
8. **Icons from lucide:** `Code`, `Tag`, `Heart`, `Coffee`, `ChevronRight`. GitHub Sponsors gets the heart, as in the design, since lucide has no brand marks.

## Risks / Trade-offs

- [dialog sizes shrink on every dialog] → they are tailwind steps, not new values, and the existing e2e axe checks run in both themes. a phone check of readability is added as a follow-up.
- [the reading mode control in two places] → one provider, and a test that changing either updates the other.
- [the Settings dialog will grow] → rows are a list, and the full-screen settings page is parked in the handoff, to revisit if it grows past font, size and transliteration.
- [two public links go live] → both accounts exist and are live, confirmed by Jimmy.
