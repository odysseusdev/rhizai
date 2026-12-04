# Proposal

## Why

the dictionary data exists but there is no app to open it in. every later change (search, word view, root and pattern views) needs a frame to sit in: the layouts, the theme, the fonts, the bottom bar, the menu and the preferences that apply to all arabic. building that frame once, and getting accessibility and the light and dark themes right early, means the lookup work can focus on lookup.

## What Changes

- a vite, react and tailwind app that runs with `bun run dev` and builds to static files.
- the landing screen from the design handoff: name, tagline, one-line description and a search pill, centred. the pill is there but search does nothing yet.
- the app frame for everything that isn't landing: a narrow layout (single column, wordmark scrolls away, floating bottom bar) and a wide layout (pinned wordmark, two equal panes that scroll on their own, centred bottom bar). the panes show empty states until the lookup change fills them.
- light, dark and system themes using the handoff's semantic colours (including the custom `root` and `pattern` pairs), switchable from the menu and remembered per device.
- the three fonts from the handoff (Aref Ruqaa for the wordmark, Inter for english, Noto Naskh Arabic for arabic), bundled with the app and not fetched from a third party.
- the bottom bar: reading-mode button, search pill and menu button, with the bottom fade.
- the menu popover (theme control, about, attributions and licence) and the two modals.
- reading mode (full, vowels, bare) that applies to all arabic app-wide and is remembered per device. the shell provides the mechanism and the arabic and transliteration display pieces. later changes use them.
- the about modal shows the dictionary data version from the manifest. if the manifest's schema version isn't one the app understands, the app shows a clear error screen instead of the frame.
- a not-found screen inside the frame, so a bad url never leaves a blank page.
- testing library and playwright set up, with a first end-to-end check of the landing and frame.
- ci also builds the app.

## Capabilities

### New Capabilities

- `app-layout`: the landing screen, the narrow and wide frames, the bottom bar and its fade, routing for landing and not-found, and the data-version error screen.
- `theme-and-typography`: light, dark and system themes, the semantic colour roles, the three font roles and arabic size floors, and per-device persistence of the theme choice.
- `reading-mode`: the three reading modes, how they change the display of arabic and transliteration, the cycle button, and per-device persistence.
- `about-and-attributions`: the menu popover, the about modal and the attributions and licence modal, including how they open, close and return focus.

### Modified Capabilities

none. the existing `dictionary-data` spec already says the app refuses data it does not understand. this change only adds the screen that does it.

## Non-goals

- no search, results, word, root or pattern views, and no data loading beyond the manifest. that is `add-word-lookup`.
- no swipe between views and no view strip or root and pattern tabs, since there are no views yet.
- no landing to results motion. it needs results to land on. the shell has the other motion (popover, modal, reduced motion).
- no filter chips, font switcher, saved words or anything else under "open / later" in the handoff.
- no hosting or deploy decision. the build output is static files and that is as far as it goes.
- no storybook yet. deferred to `add-word-lookup`, see design decision 11.

## UX states and accessibility

- loading: the manifest is bundled with the app, so there is nothing to wait for. no spinner is needed. [to confirm: if the manifest ends up fetched instead, it gets a loading state.]
- error: schema version mismatch gets a full-screen message saying what happened and what to do (reload, or update the app). no raw errors.
- empty: both wide panes and the narrow content area show an empty state until there is an entry. not-found is its own empty state with a way back to landing.
- accessibility: wcag 2.2 aa. touch targets at least 44px. real buttons and labels, icon-only buttons have names (the reading-mode button announces the current mode). menu and modals trap and return focus and close on escape. `prefers-reduced-motion` is honoured. both themes are checked for contrast, especially `muted-foreground` on `card` in dark.
- mobile-first, tailwind's default breakpoints and semantic tokens only, container queries for pieces that sit in different width slots, no sideways scroll at 320px wide.
- messages: nothing here has field errors (the search pill has no validation), destructive actions or action results needing a toast. theme and reading-mode changes are announced through the control's own state and a polite live region. the one page-level failure (schema mismatch) says what happened and what to do, with no raw error.

## Impact

- new app code under `src/app/`, `index.html` and vite config at the root. `src/lib/` is untouched except for any pure helper added there.
- `tsconfig`, vitest config and biome config change to cover jsx and a browser environment.
- new dependencies (listed with alternatives in design, all need Jimmy's ok before install).
- `AGENTS.md` commands (dev, e2e) and structure notes get updated.
- `.github/workflows/ci.yml` gets a build step and an e2e step (chromium only).
- reads `data/generated/manifest.json` and `SCHEMA_VERSION` from `src/lib/schema.ts`.
