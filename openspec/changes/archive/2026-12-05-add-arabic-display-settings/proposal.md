# Proposal

## Why

arabic is the hero of the app, and how it reads is personal: the face that makes dots and harakat clearest for one learner is not the one another likes, and some people need it bigger without enlarging the whole page. `add-settings-and-support` gave Settings a Reading section with a live preview and room for more rows. this fills two of them: the arabic font and the arabic text size, as set out in `docs/design/dialogs-handoff.md`.

## What Changes

- Settings gets two more rows in the Reading section, below Reading mode: **Arabic font** (Noto, Amiri) and **Arabic text size** (Standard, Large, Larger).
- the font choice swaps the face for all arabic in the app, including the search field's arabic and the reading-mode button's glyph, which change face but never size. Noto Naskh Arabic stays the default (clearest dots and harakat for learners), Amiri is the calligraphic alternative. english text never changes.
- the size choice scales arabic by one factor (1 for Standard, then 1.15 and 1.3), everywhere except the search field and the reading-mode button's glyph, which stay at their current size so they never press against their borders. english never changes, and layouts grow and wrap rather than clip.
- the preview shows both choices live, with no code of its own: it already draws through the same arabic components.
- both choices persist per device, are read defensively with fallbacks to Noto and Standard, and are applied before first paint so a saved choice never flashes the default.
- adds one dependency: `@fontsource/amiri` (arabic subset, self-hosted like Noto, its font files declared by the app so Amiri can be drawn at 90%).

non-goals:
- no growth of the search field's arabic or the reading-mode glyph: they keep their size at every setting.
- no change to the english type, the wordmark face or the arabic size floors. a larger size only ever scales up, so the floors still hold.
- no per-screen sizes and no free-form size slider.
- no transliteration style (its own change, `add-simple-transliteration`).
- no lazy loading of Amiri. it is bundled the same way Noto is (decided with Jimmy).

UX states and accessibility: nothing here is async. the controls are the same segmented controls Settings already uses (44px segments, named group, pressed state). larger arabic must not clip or cause sideways scroll at 320px, which an e2e check covers at the largest setting. changing size or font announces nothing new: the preview and the page change in place.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `settings`: two more settings, Arabic font and Arabic text size.
- `theme-and-typography`: the arabic face is the chosen one (Noto by default), and the size floors hold at every size setting.

## Impact

- `src/app/state/` new arabic display state and provider (font and size, storage keys `rhizai-arabic-font` and `rhizai-arabic-size`), `settings-dialog.tsx`, `arabic.tsx`, `search-pill.tsx`, `reading-mode-button.tsx`, `src/app/styles/` (font imports, font role, scale), `index.html` (the before-paint script).
- dependency: `@fontsource/amiri` (OFL-1.1, maintained, latest release July 2026, ships css and font files, no types needed, arabic subset only). alternatives considered: self-hosting the font files by hand (more upkeep, no gain) and loading Amiri from a font service (a third-party request, which the app avoids).
- tests: provider and parse tests, settings dialog tests, a styles test for the new font role, e2e for the two settings, no sideways scroll at 320px at the largest size, and axe in both themes with Amiri and Larger on.
