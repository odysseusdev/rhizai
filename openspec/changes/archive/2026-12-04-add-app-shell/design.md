# Design

see proposal.md for why and what. this is how.

## Context

- the repo is typescript on bun with biome and vitest. `src/lib/` is shared pure code (no node, no dom). `pipeline/` is build-time only. there is no app code, no vite, no react.
- `tsconfig.json` has `lib: ["ES2023"]`, `types: ["node"]` and includes `src`, `pipeline` and `vitest.config.ts`. vitest runs `src/**/*.test.ts` in a node environment.
- ci runs lint, typecheck and test. biome only covers `src`, `pipeline`, `data/curated` and root `*.ts` and `*.json`.
- `data/generated/manifest.json` has `dataVersion`, `schemaVersion` and the rest. `src/lib/schema.ts` exports `SCHEMA_VERSION` and the `Manifest` type.
- the design handoff (`docs/design/handoff.md`) holds the look, tokens, layout and behaviour. its values are indicative and the framework's defaults win where sensible.

## Goals / Non-Goals

**Goals**
- a frame that later changes only fill in, without reworking layout, theme or overlays.
- the rules that live in handoff (reading mode, theme, a11y) live in tested code, not scattered in components.

**Non-goals**
- no data loading beyond the manifest, no search state. the search pill's text is local state only.

## Decisions

### 1. folders: `src/app/` for react, `src/lib/` stays pure

- `src/app/` (new) holds react code: `main.tsx`, `app.tsx`, `routes/`, `components/`, `components/ui/` (shadcn output), `state/` (theme and reading mode), `styles/`.
- `src/lib/` stays free of the dom. the one new pure piece is `src/lib/arabic/strip-harakat.ts` (new) used by reading mode and tested in node.
- `index.html` and `vite.config.ts` (new) sit at the root, since the root holds only config and docs.
- components follow AGENTS.md: function components, props as `type XProps` extending `ComponentProps<>` (or the base component's props), destructured, `...props` last. default exports only where a tool needs one (`vite.config.ts`).
- why: AGENTS.md says `src/lib/` never touches the dom, so react code gets its own folder. the archived data design flagged a possible move of `src/lib/`. nothing needs it, so we don't move it.

### 2. two tsconfigs, two vitest projects

- `tsconfig.json` stays as the node and pure-code config (pipeline, `src/lib`). `tsconfig.app.json` (new) adds `lib: ["ES2023", "DOM", "DOM.Iterable"]`, `jsx: "react-jsx"` and `types: ["vite/client"]` for `src/app`. `bun run typecheck` runs both.
- `vitest.config.ts` gets two projects: node for pipeline and `src/lib`, jsdom for `src/app/**/*.test.tsx`.
- why: keeps `src/lib` from quietly importing dom types. alternative was one tsconfig with the dom lib on everywhere, which loses that check.

### 3. routing

- react-router in declarative mode (`BrowserRouter`, `Routes`). routes: `/` landing, `*` not-found inside the frame. the lookup change adds `/word/:id`, `/root/:id`, `/pattern/:id` and the frame already takes route content as children.
- the landing screen sits outside the frame. everything else renders inside `<Frame>`.
- why a router now: urls for entries are needed in the next change, and adding it later means reworking the entry point. it was your pick.
- state follows the AGENTS.md ladder. the search pill's text is plain `useState` in the shell. once search exists it belongs in the url, and `add-word-lookup` moves it there. theme and reading mode are small cross-tree values, so they use context. there is no server data in the shell.
- the data check wraps the router. on mismatch it renders the error screen instead.

### 4. layout switching with container width, not js

- the frame uses css only: tailwind's container queries (or a viewport breakpoint) switch single column to two panes. no `matchMedia` and no device sniffing. the breakpoint is tailwind's default `md` (768px, agreed), not a custom value, since AGENTS.md says design system breakpoints only. it is checked against the fold-cover and inner widths in the handoff once the frame exists. pieces that sit in slots of different widths (the bottom bar, pane contents) use container queries.
- narrow: the page scrolls, the wordmark is first in flow, the bottom bar is `position: fixed` with the fade behind it and bottom padding on content.
- wide: a grid with the wordmark row on top and two `overflow-y: auto` panes under it. the divider is a border on the right pane spanning the grid row.
- reserve space with env(safe-area-inset-bottom) so the bar clears phone home indicators.

### 5. theme

- tokens in plain css, two tiers: primitives (palette, spacing, type scale) feeding shadcn's semantic variables, plus custom `--root`, `--root-foreground`, `--pattern`, `--pattern-foreground`. light under `:root`, dark under `.dark`. values from the handoff table, converted from hex to `oklch()`.
- components only use semantic tokens, never raw values or primitives (AGENTS.md). type is the exception: the handoff says its sizes are indicative and to prefer the framework's defaults, so text uses tailwind's default scale and we add no custom size tokens. the handoff sizes map to the nearest default: body `text-base`, subtitle `text-sm`, label `text-xs`, wordmark `text-3xl` (landing `text-6xl`), arabic hero `text-5xl`, list rows `text-3xl`, standalone arabic and the search input `text-2xl`, inline arabic `text-xl`. the arabic floors (22px standalone, 19px inline) hold because those defaults are 24px and 20px, and `<Arabic>` (5.2) is where the sizes live and are tested. arabic gets roomy line height from one `:lang(ar)` base rule, not per-size tokens. a lint-style test greps `src/app/` for raw hex, `oklch(` and palette class names and fails on a hit outside the token css.
- theme state in `src/app/state/theme.tsx` (new): a small provider with `light | dark | system`, reading and writing `localStorage` inside try and catch, falling back to `system`. system listens to `prefers-color-scheme`.
- no flash: a tiny inline script in `index.html` reads the stored value and sets the `dark` class before first paint. it duplicates a few lines of the provider's logic on purpose, so the provider has a test that checks both agree on the storage key and values.
- alternative: `next-themes`. it is built for next and does the same small thing. not worth a dependency.
- contrast is checked with a vitest test that computes ratios for each foreground and surface pair from the token values. it fails on anything under aa.

### 6. fonts

- self-hosted through `@fontsource` packages: Aref Ruqaa 700, Inter 400 500 600, Noto Naskh Arabic 400 600. latin and arabic subsets only, `font-display: swap`.
- why self-hosted: no third-party request on every visit, works offline later. alternative was the google fonts link tag, which leaks every visit to google.
- three tailwind font families: `font-display`, `font-sans`, `font-arabic`.
- wordmark uses `text-box: trim-both cap alphabetic` where supported, with plain line-height tuning as the fallback.

### 7. reading mode

- state in `src/app/state/reading-mode.tsx` (new), same shape as theme: provider, cycle function, storage in try and catch, fallback `full`.
- display goes through two components (new): `<Arabic>` renders text with `lang="ar"`, `dir="rtl"` and the naskh face, and strips harakat when the mode is `bare` using `stripHarakat`. `<Transliteration>` renders nothing unless the mode is `full`. later changes use these everywhere arabic or transliteration shows, so the rule lives in one place.
- `stripHarakat` (pure, in `src/lib/arabic/`) removes the harakat and tatweel range and leaves letters, including hamza and alif variants, as they are. it is not `normalise`, which also folds letters for matching.
- the button's accessible name is "reading mode: full" (and so on), and an `aria-live="polite"` region announces the change.

### 8. ui primitives and overlays: shadcn on base ui

- **shadcn first, base ui primitives second, hand-rolled never** for anything interactive (buttons, inputs, popover, dialog, toggles), so accessibility behaviour comes from one tested place. the first cut of group 3 hand-rolled a search pill and bar buttons. they were rebuilt on shadcn's `input-group` and `button` before the group was committed.
- `shadcn init` (vite, base ui, preset nova, lucide, no rtl) wrote `components.json` and a stock theme into our css. the stock theme, its geist font and its `lib/utils.ts` were discarded, since they would override our tokens and fonts. only `components.json` and the generated components were kept. the cli also needed `paths` in the root `tsconfig.json` to find `@/`.
- generated files live in `src/app/components/ui/`, are edited freely (they are ours once copied) and carry a comment at the top where edited. local edits so far: 44px touch-target sizes on `button` and card colours on its outline variant. they are exempt from the jsdoc and explicit-type conventions so upstream updates diff cleanly, and biome's `useSemanticElements` and `useKeyWithClickEvents` rules are off for that folder only (shadcn's input group trips both).
- a link that should look like a button uses `buttonVariants` on a real `Link`. base ui's `Button` with `render` and `nativeButton={false}` forces `role="button"`, which is wrong for navigation.
- the stock `input` drops to `text-sm` from `md` up, below the arabic floor, so arabic inputs pass `md:text-2xl`.
- you picked shadcn with base ui. components generated so far: `button`, `input`, `input-group` (and `textarea`, which input group pulls in). group 4 adds `popover`, `dialog` and `toggle-group` (or `tabs`). base ui gives focus trapping, escape, scrim dismissal and aria for free, which is the hard accessible part.
- the cli and its generated imports bring small helper packages (`class-variance-authority`, `cn` and an icon library). see dependencies. `cn` is shadcn's own class-merging package, which replaced `clsx` plus `tailwind-merge` in september 2026, so we use it instead of a hand-written helper. everything imports `{ cn } from "cn"` directly, with its default config. (an earlier draft added custom `text-*` size tokens, and the default `cn` dropped `text-body` when `text-foreground` followed it, because it read the custom size as a colour. dropping the custom sizes for tailwind's defaults removed the problem, and the need for a configured `cn`.)
- menu popover anchors above the menu button. modals are dialogs with a title, a close button and a scrim. focus returns to the trigger. the popover closes when a modal opens, and focus goes to the modal, then back to the menu button on close.
- motion: shadcn's own enter and exit classes (`tw-animate-css`: a short fade, plus a slight zoom or slide, 100ms), no animation library. a single `prefers-reduced-motion` rule in `index.css`, outside every `@layer`, cuts all animation and transition time to near zero, so it beats the layered utilities without `!important`. e2e emulates both settings and measures the real durations.
- base ui's popover popup has `role="dialog"`, so the menu popover gets `aria-label="Menu"` or axe flags an unnamed dialog.
- base ui's modal focus guards hand focus back on the next animation frame. a real user can't beat that, but a script can, so e2e presses Tab and waits two frames. jsdom doesn't run it that way, so unit tests only check initial focus and what is hidden, and e2e checks the full Tab and Shift+Tab loop.

### 9. manifest and version check

- `import manifest from "../../data/generated/manifest.json"` (needs `resolveJsonModule` in `tsconfig.app.json`). it is tiny and bundles into the app, so there is no loading state.
- `checkSchemaVersion(manifest, SCHEMA_VERSION)` is a pure function in `src/lib/` (new, tested) returning ok or a mismatch result. the app maps a mismatch to the error screen.
- stored preferences (theme, reading mode) are outside data, so they are narrowed by hand against their allowed values. zod isn't installed yet and AGENTS.md says adding it needs a check, so the shell doesn't add it for two string checks. see decision 11 for where it lands.
- the large generated files are not imported. how they load is decided in `add-word-lookup`.
- app version: read from `package.json` through a vite `define` constant. the field moves from `0.0.0` to `0.1.0` in this change.

### 10. tests

- testing library queries go by role first, then label or text. no test ids unless nothing else works.

- unit (vitest, node): `stripHarakat`, `checkSchemaVersion`, the contrast test.
- component (vitest, jsdom, testing library): theme provider (persist, fallback, system), reading mode (cycle, persist, fallback, bare strips harakat, transliteration visibility), menu and modals (open, escape, scrim, focus return), search pill clear button, not-found, error screen.
- e2e (playwright, chromium): landing is centred with no bar, the frame at 320px has no sideways scroll, wide shows two panes, theme survives a reload, reading mode survives a reload, menu to about shows the data version, tab order.
- e2e runs against `vite preview` of a built app. ci runs it too, chromium only, so the layout and a11y checks gate merges. the cost is a browser install per run (cached where possible). if ci time becomes a pain, e2e can move to a separate job.
- a11y: biome's a11y rules cover jsx. the archived data design asked to compare against `eslint-plugin-jsx-a11y` before relying on biome, so group 1 does that check and records the answer. e2e adds an axe pass on landing, the frame and each open overlay, in both themes.
  - **result of the check (task 1.4):** biome 2.6 ships 40 a11y rules and the recommended preset turns on the ones that matter here. against `eslint-plugin-jsx-a11y` 6.10, every active rule has a biome equivalent (for example `alt-text` is `useAltText`, `click-events-have-key-events` is `useKeyWithClickEvents`, `label-has-associated-control` is `noLabelWithoutControl`, `prefer-tag-over-role` is `useSemanticElements`). a throwaway file with a bare `<img>`, a clickable `<div>` and a `<button>` was flagged by `useAltText`, `noStaticElementInteractions`, `useKeyWithClickEvents` and `useButtonType`.
  - **gap:** `control-has-associated-label` has no biome match. a `<button>` holding only an icon passed lint in the same throwaway file. icon-only buttons are the bottom bar's whole job, so that gap matters. it is covered by role-first component tests (`getByRole("button", { name })` fails on an unnamed button) and by the axe pass in e2e (`button-name`). the other gaps, `no-onchange`, `accessible-emoji` and `label-has-for`, are deprecated upstream and don't need cover.

### 11. package-backed choices AGENTS.md asks this change to settle

| area | decision | when it lands |
|---|---|---|
| icons | `lucide-react` (your default, and shadcn's) | installed in this change |
| forms | none. the only input is the search pill, a plain controlled `input` with no validation. a forms package gets decided when a real form shows up. | n/a |
| data fetching | TanStack Query (`@tanstack/react-query`, mit, ships types, released this month). keeps server data on the server and out of a global store, with loading, error and retry states built in. alternative: plain `fetch` in a small hook. | installed in `add-word-lookup`, where the shell's first fetch appears. nothing in the shell fetches. |
| network mocks | MSW (`msw`, mit, ships types, released this month), so component tests can fake the dataset responses at the network layer. alternative: stub `fetch` by hand. | installed in `add-word-lookup` with the first test that needs it |
| validation of fetched data | zod (`zod`, mit, ships types) per AGENTS.md. needed once real files are fetched and narrowed. | installed in `add-word-lookup`, with a fresh check with Jimmy then |
| stories | storybook deferred. the shell has few presentational pieces and component tests cover behaviour. stories arrive with list rows and entry headers. | decided in `add-word-lookup` |

only the first row installs anything now. the rest are recorded so the next change starts from a decision, and each still gets a final package check when it is installed.

performance: no memoising. nothing in the shell is heavy enough to lazy-load (both modals are small text), so the bundle is a single chunk. the lookup change revisits that when the dataset code arrives.

## Dependencies (all need your ok before install)

you approved the whole table (including shadcn on base ui, react-router, lucide icons and axe). versions checked on npm on 2026-12-04, all permissive and actively released.

| package | kind | for | alternatives | notes |
|---|---|---|---|---|
| `react`, `react-dom` | runtime | the ui | preact | 19.x, mit |
| `react-router` | runtime | routes | tanstack router, wouter | 8.x, mit, ships types. your pick |
| `@base-ui/react` | runtime | dialog, popover, toggle group | radix (shadcn's other base) | 1.x, mit, ships types. your pick |
| `class-variance-authority` | runtime | variant classes in shadcn's generated components | write the variants by hand | small, mit |
| `cn` | runtime | class joining and tailwind conflict merging, replaces `clsx` and `tailwind-merge` | `clsx` plus `tailwind-merge` (what we had) | shadcn's own package (`shadcn-ui/cn`), mit, ships types, no dependencies, released nov 2026. you flagged it, and shadcn 4.24 itself depends on it |
| `lucide-react` | runtime | icons (search, menu, close, chevron) | phosphor (last release May 2025, misses the release bar), inline svgs | your default and shadcn's. released this month, ships types. licence is isc, which is mit-equivalent but not literally on your list. imports are per icon so unused ones stay out of the bundle |
| `@fontsource/inter`, `@fontsource/noto-naskh-arabic`, `@fontsource/aref-ruqaa` | runtime | self-hosted fonts | google fonts link, hand-copied woff2 | ofl fonts, mit packaging. woff2 only reaches the browser on use |
| `vite`, `@vitejs/plugin-react` | dev | dev server and build | none seriously, stack named it | mit |
| `tailwindcss`, `@tailwindcss/vite` | dev | styling | none, stack named it | 4.x, mit |
| `@types/react`, `@types/react-dom` | dev | types | | |
| `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom` | dev | component tests | happy-dom instead of jsdom | testing library is in your new-repo defaults |
| `@playwright/test` | dev | e2e | | apache-2.0, your defaults |
| `@axe-core/playwright` | dev | automated a11y checks in e2e | pa11y, lighthouse ci | your pick. mpl-2.0, outside the mit, apache, bsd list, but it is dev-only and never ships |
| `shadcn` | dev | the cli that generates the ui components, and a css file some of them import | copy by hand | installed as a dev dependency instead of run via `bunx`, because the generated css imports `shadcn/tailwind.css` |
| `tw-animate-css` | dev | the enter and exit animation classes shadcn's popover and dialog use | write the keyframes by hand | added by `shadcn init`, mit. not imported until group 4 needs it |

AGENTS.md says "no runtime dependencies" for now. that line gets updated in the same change as the first install.

## Risks / Trade-offs

- [shadcn's base ui style or cli may not match vite 8 or tailwind 4.3 cleanly] → try the cli in group 1 and record what we hit. fall back to copying the base ui parts by hand.
- [hand-picked hex to oklch conversion can shift contrast] → the contrast test runs on the final values.
- [inline no-flash script and the provider drift apart] → test asserts the shared key and values.
- [fixed bottom bar and mobile keyboards behave differently across browsers] → test in chromium at narrow size, record anything odd for `add-word-lookup`, where the keyboard matters most.
- [reading-mode components get skipped by later changes] → named in the specs, and AGENTS.md gets a line saying arabic and transliteration go through them.
- [mismatch screen can't be reached in normal use] → the check is a pure function with unit tests, and a component test renders the screen with a fake manifest.

## Migration Plan

- no data or deploy migration. the app is new.
- rollback is reverting the branch. `src/lib/` and `pipeline/` are unchanged apart from the two small additions.

## Open Questions

- none that change the plan. the 768px breakpoint is confirmed once the frame exists.

## ui copy

app copy follows the "ui copy" section of `AGENTS.md`: sentence case, proper nouns capitalised, only the `rhizai` wordmark lowercase, australian spelling. the mockups in `docs/design/` win over the handoff text. strings the mockups don't show (empty states, not-found, the about body, "App version", "Dictionary data", accessible names, the schema mismatch screen) are proposed to Jimmy for approval before they are treated as final.

## notes for add-word-lookup

found while checking the whole app in 6.2:

- the arabic sample in the main empty state only shows when `<Frame>` has no children. the only frame route today is not-found, so nobody sees it until a search route renders the frame empty. the sample is covered by a unit test, and the mode itself by the button.
- at 320px the landing search pill is narrower than its placeholder, so "Search Arabic or English" is clipped. the pill still works, but check the wording and size again once real search lands.
- the bottom bar has only been run in desktop chromium at mobile widths. check it with a real on-screen keyboard (it is `position: fixed`), and check the search input and border contrast (wcag 1.4.11), which no test covers yet.
- the schema mismatch copy ("This version of rhizai can't read the dictionary data") has no mockup and needs wording approval.
