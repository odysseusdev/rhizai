# Tasks

branch `feat/add-app-shell`. each group is one commit (scope `app` unless noted) and works on its own. i propose each commit message and wait for your approval before committing. every group lands its own tests and doc updates. generated shadcn files don't count against the ~400 line guide.

## 1. Scaffold and tooling

- [x] 1.1 Install the approved dependency table in design.md with bun, set shadcn's icon library to lucide, and bump `package.json` version to `0.1.0`. verify `bun.lock` is updated and nothing outside the table was added.
- [x] 1.2 Add `index.html`, `vite.config.ts`, `tsconfig.app.json`, `src/app/main.tsx` and a bare `app.tsx`, plus `dev`, `build:app` and `preview` scripts. verify `bun run dev` serves a page and `bun run build:app` writes `dist/`. (the existing `build` script is the data pipeline, so the app build gets its own name: `build:app`.)
- [x] 1.3 Split vitest into node and jsdom projects, add testing library setup, extend `typecheck` to cover both tsconfigs, and point biome at `src/app/` and `index.html` if needed. add one smoke component test. verify `bun run typecheck`, `bun run test` and `bun run lint` pass.
- [x] 1.4 Compare biome's a11y rules with `eslint-plugin-jsx-a11y` (the check the data change deferred) and record the answer in design.md. verify the note names any gap and what covers it.
- [x] 1.5 Update `AGENTS.md` (dev command, structure with `src/app/`, the "no runtime dependencies" line, and the "decided in `add-app-shell`" line, which should now point at design decision 11: lucide installed, TanStack Query, MSW and zod landing in `add-word-lookup`, no forms package, stories deferred; a line on `<Arabic>` once it exists) and `.github/workflows/ci.yml` (add the app build now, and the e2e step in 3.4 once e2e exists). verify the ci commands match the scripts.

## 2. Theme, tokens and fonts

- [x] 2.1 Add the two-tier token css (palette primitives feeding shadcn semantic variables, plus custom `root` and `pattern` pairs), light and dark, converted from the handoff table to `oklch()`. add the test that fails on raw colour values or palette classes in `src/app/`. verify a vitest contrast test passes aa for every foreground and surface pair in both themes, including `muted-foreground` on `card` in dark.
- [x] 2.2 Bundle the three fonts, wire the `display`, `sans` and `arabic` families, with a `:lang(ar)` base rule for the arabic face and line height. type sizes use tailwind's default scale (no custom size tokens). verify the built app loads fonts from its own origin (a test on the css and the built output).
- [x] 2.3 Add the theme provider (light, dark, system, persisted, safe fallback, follows the os) and the inline no-flash script in `index.html`. verify component tests for first visit, choose dark, os change, unavailable storage and unknown stored value, and that the script and provider share key and values.

## 3. Landing and app frame

- [x] 3.1 Add react-router with `/` landing and `*` not-found, the `<Frame>` shell, and the landing screen (centred name, tagline, description, search pill, no buttons). verify component tests for the landing contents and not-found with its link back, and the page has one main landmark and a title on each screen.
- [x] 3.2 Build the narrow frame: scrolling wordmark, floating bottom bar (search pill and round buttons built on shadcn's `input-group` and `button`, generated here ahead of 4.1), bottom fade, bottom padding and safe-area inset, empty state. verify component tests for the clear button and empty state, plus a playwright check at 320px for no sideways scroll and the last item clearing the bar.
- [x] 3.3 Build the wide frame: pinned wordmark, two independently scrolling panes with the full-height divider, centred bar, empty states in both panes. settle the breakpoint. verify a playwright check that wide shows two panes and one pane scrolling leaves the other still, and that resizing across the breakpoint switches layouts.
- [x] 3.4 Add playwright config and the first e2e specs (landing, frame at both widths), and add `e2e` to `package.json`. add `@axe-core/playwright` checks on landing and the frame. add the e2e step to `.github/workflows/ci.yml`. verify `bun run e2e` passes locally and in ci (chromium only, browser install cached). update AGENTS.md e2e command.

## 4. Menu, modals and theme control

- [x] 4.1 Generate the base ui shadcn components (`button`, `popover`, `dialog`, `toggle-group`) into `src/app/components/ui/`. they import `cn` from the `cn` package as generated. `button`, `input` and `input-group` already exist from group 3, so this adds `popover`, `dialog` and `toggle-group`, imports `tw-animate-css` (and `shadcn/tailwind.css` if the components need it) and adds a global `prefers-reduced-motion` rule. verify the build passes and each renders in a component test.
- [x] 4.2 Build the menu popover (theme control, about, attributions and licence) on the menu button, wired to the theme provider. verify component tests for open, focus inside, escape and outside-tap close, focus return, the selected theme option, and a playwright check that the theme survives a reload.
- [x] 4.3 Add the about and attributions modals with the content from the specs, including the data version from the manifest and the app version (`0.1.0`). verify component tests for content, the three ways to close, focus trap and focus return, and a playwright check from menu to about showing the data version, with an axe pass on both modals.
- [x] 4.4 Add popover and modal motion with the reduced-motion variant. verify a test (or playwright with reduced motion emulated) shows no transition when reduced motion is on.

## 5. Reading mode

- [x] 5.1 Add `src/lib/arabic/strip-harakat.ts` with unit tests (harakat and tatweel removed, letters and hamza forms kept, unvowelled input unchanged, same output for same input). verify `bun run test`.
- [ ] 5.2 Add the reading-mode provider (cycle, persist, fallback to full) and the `<Arabic>` and `<Transliteration>` components. `<Arabic>` takes a size (hero, row, ui or inline) and maps it to a default tailwind text size at or above the floors (22px standalone, 19px inline). verify component tests for the three modes, cycling order, reload persistence, unavailable storage and unknown stored value, and that every `<Arabic>` size is at or above its floor.
- [ ] 5.3 Add the reading-mode button to the bar (`حَ` or `ح` and the mode label, accessible name, live announcement, 44px). put a small arabic sample in the empty state so the mode is visible before lookup exists. verify a component test for the name and announcement and a playwright check that the mode survives a reload.

## 6. Data version check

- [ ] 6.1 Add `checkSchemaVersion` in `src/lib/` with unit tests, and the full-screen mismatch error with what happened and what to do. verify unit tests for match and mismatch, and a component test that renders the screen from a fake manifest, shows no frame and no raw error.
- [ ] 6.2 Run the whole app by hand and with e2e at 320px, a phone width and desktop in both themes and all three reading modes. verify lint, typecheck, unit tests, build and e2e pass, and note anything odd (keyboard and bottom bar behaviour especially) for `add-word-lookup`.

## Workflow follow-up

- run `/code-review` and the `spec-checker` agent before archiving.
- open the pr from branch `feat/add-app-shell` with the summary, then archive the change after merge.
