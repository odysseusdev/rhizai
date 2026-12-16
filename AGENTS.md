# AGENTS.md

instructions for any coding agent in this repo. existing repo conventions win over anything here.

## stack
- typescript (strict) on bun. biome for lint and format. vitest for tests.
- a build-time data pipeline, shared pure code, and the app (vite, react, tailwind, shadcn on base ui, react-router, lucide icons).
- runtime dependencies are only what the app needs in the browser. adding any package needs a check with Jimmy first.

## commands
- dev: `bun run dev` (app build: `bun run build:app`, preview it: `bun run preview`)
- build: `bun run build` (data from a fetched dump, see `docs/data-refresh.md`), fetch the dump first with `bun run fetch`
- lint: `bun run lint` (format and autofix: `bun run format`)
- typecheck: `bun run typecheck`
- unit tests: `bun run test`
- e2e tests: `bun run e2e` (playwright, chromium only, in `e2e/`. it builds and previews the app itself. first time on a machine: `bunx playwright install chromium`)

## structure
- `src/lib/` shared pure code, imported by both the pipeline and the app (normalisation, schema types). nothing in here touches node or the dom.
- `src/app/` the react app (entry, routes, components, `components/ui/` shadcn output, state, styles). use shadcn components (then base ui primitives) for anything interactive, never hand-rolled inputs or buttons. `components/ui/` stays close to upstream: edits get a comment at the top of the file, and it is exempt from the jsdoc and explicit-type rules. the only place that touches the dom. may import from `src/lib/`, never the other way round.
- `pipeline/` build-time code, never shipped to the browser. `fetch`, `build`, `stream`, plus `extract/`, `infer/`, `patterns/`, `emit/`.
- `src/app/data/` fetching and checking the dictionary files at runtime (TanStack Query, zod), including the three word detail files, which load only when a row on the word view is opened. `src/lib/search/` is the pure search code, shared like the rest of `src/lib/`.
- `data/curated/` hand-written inputs. `data/generated/` committed pipeline output, never edit by hand.
- `.cache/` the wiktionary dump, gitignored, never committed.
- `openspec/` specs and changes. `docs/` the roadmap (`docs/roadmap.md`), deployment and data refresh docs.
- dependencies point toward the base: `src/lib/` never imports from `pipeline/`.
- keep together what changes together: unit tests sit next to the code as `*.test.ts`. e2e tests go in a top-level `e2e/` once they exist.
- the root holds only config and docs.

## code
- formatting: biome decides (2 spaces, double quotes, semicolons). run `bun run format` before handing over.
- file names: kebab-case everywhere.
- names: full and descriptive, in code and in generated data keys. no single-letter names and no shortening for the sake of it. only widely known abbreviations like `id`, `url`, `api`.
- types: declare with `type`, not `interface` (biome enforces this).
- imports in `src/app/`: `@lib/...` for `src/lib/`, `@/...` for another folder of the app, `./` within the same folder.
- exports: named by default. default exports only where a tool requires them (e.g. vite config). no re-export `index.ts` files. export only what's used elsewhere.
- comments: full JSDoc on every function and class, with `@param` and `@returns`. single-line `/** */` on consts and types. `//` only where the logic isn't obvious.
- typescript: `strict` plus `noUncheckedIndexedAccess`. explicit types on function signatures (parameters and return types) and exported consts. local variables can be inferred when the type is obvious. avoid `any`; narrow with checks, parse outside data with zod, and use `satisfies` instead of casting. `as const` is fine. a real `as` needs a `//` saying why. never `as any`, `as unknown as X`, or `!` without a reason.
- zod is installed (used as `zod/mini`, the smaller api) for the dictionary files fetched at runtime, in `src/app/data/`. the pipeline's validators still narrow by hand.
- named functions use the `function` keyword. arrow functions are fine as callbacks.
- `const` unless reassignment is genuinely needed. prefer immutable updates (`[...items, item]`, `{ ...object, key: value }`) over mutation.
- es modules only, `async`/`await` over promise chains.
- errors: never swallow them. handle them, or rethrow with useful context. the pipeline fails loudly with a clear message and writes no partial output.
- determinism: pipeline output must be byte-identical on a rerun. stable sorts, sorted keys, no timestamps.
- security: no secrets committed or logged. sanitise before rendering any HTML.
- logging: no stray `console.log`. the pipeline's printed score and coverage summary is the one intended output.

## writing and git
- docs and comments: australian english, no em dashes, no filler words, write like a human. markdown docs (README, CONTRIBUTING) are all lowercase prose, only code, commands, file names and URLs keep their case.
- naming: descriptive, with greek themes woven into repo, app and file names where it fits (the repo name is the example).
- commits: conventional commits with scopes, like `feat(app): ...` or `fix(pipeline): ...`. never commit without approval, propose the message first.
- branches: `<type>/<short-kebab-description>`, 2 to 5 words, verb-led. openspec work uses the change name. never commit straight to `main`, open a pr.
- new packages: ask first. say what it's for, one or two alternatives, and how it meets the bar (maintained, permissive licence, ships types, small if it reaches the browser).

## ui copy
- the app's voice is the copy already in the app, not the docs tone above. read the strings next to where you are working in `src/app/` and match them.
- tone: a learner's dictionary. plain, clear, friendly, no slang or jokes. explain what something is rather than assume dictionary jargon.
- case: normal sentence case with proper punctuation. proper nouns keep their capitals (Arabic, Egyptian, Wiktionary). only the wordmark `rhizai` is lowercase.
- spelling: australian english, as in the app ("Attributions & licence").
- examples from the app: "A root-first Arabic dictionary", "Search Arabic or English", "More meanings", "You searched ... the plural: writers".
- applies to every user-facing string: labels, buttons, headings, messages, placeholders, page titles and accessible names. new strings follow it, and a change that needs a voice the app doesn't show yet proposes the wording for approval first.

## testing
- tests exist, so keep them current. always test logic with no ui (normalisation, extraction, inference, validators), and write a failing repro test first for bug fixes.
- the pipeline's fixture dump is hand-written because the 868 MB real dump is not in the repo. accuracy checks against the real dump are a build step, not a unit test.
- typecheck and lint always pass.

## ux (for the app, once it exists)
- accessibility: WCAG 2.2 AA minimum. touch targets at least 24px, ideally 44px.
- every async view has loading and error states. every list or collection has an empty state.
- field errors show inline next to the field (wired with `aria-describedby`), on blur or submit, and keep the input. action results show as a toast announced to screen readers. prefer undo over a confirm dialog for destructive actions. a failed section shows an inline error with retry.
- messages say what happened and what to do next. never show raw errors or stack traces.
- responsive: mobile-first, design system breakpoints and tokens only, no sideways scroll at 320px wide, container queries for components that sit in slots of different widths.

## react (for the app, once it exists)
- function components. props as `type XProps` extending `ComponentProps<>` (or the base component's props), destructured, `...props` passed last.
- state, first that fits: server data stays on the server, never copied into a global store → shareable ui state in the url → `useState`/`useReducer` → context for small cross-tree things → a store only for real global client state.
- components only use semantic tokens, never raw values or primitives.
- tests: Testing Library, query by role first.
- arabic and transliteration in the app go through `<Arabic>` and `<Transliteration>` (`src/app/components/`), never raw text, so the reading mode applies everywhere. `<Arabic>` takes a `size` (hero, row, ui, inline) that maps to a default tailwind size at or above the floors.
- no memoising until measured. lazy-load heavy client pieces.
- motion: view changes slide with React's `<ViewTransition>` (`slide-transition.tsx`, direction from `use-directed-navigate.ts`). never start a view transition from something the user is typing into: while one starts, keys reach the input but not React's change handler and letters are lost. the landing move and the results fade use the Web Animations API or plain css for that reason. every motion has to switch off under `prefers-reduced-motion`.
- focus and scroll: an opened entry takes focus on its heading (`use-entry-focus.ts`) and scroll is restored per history entry in memory (`use-scroll-restoration.ts`). the tab strips are sticky.
- copy and shortcuts: the heading arabic has a `copy-button.tsx` that copies it through `arabicForMode` (what the reading mode shows). `use-search-shortcut.ts` is the one page-wide key handler: Cmd or Ctrl plus K focuses the pill on wide screens only, and Escape in the pill (in `url-search-pill.tsx`) clears it. no single-character shortcuts, which would need a way to switch them off (WCAG 2.1.4).
- recent searches: the last 8 searches that led to an opened entry, kept on the device under `rhizai-recent-searches` (through `safe-storage.ts`, checked with zod on read). `record-search.tsx` records one when a found entry opens, and the list shows on landing and the empty search screen. a message that must outlive its component uses `aria-live`, not `role="status"`, since tests and people look up the page's existing status regions by role.
- package-backed choices were decided in the `add-app-shell` change (design decision 11): icons are `lucide-react`. no forms package until a real form exists. data fetching is TanStack Query, network mocks are MSW (dev only) and fetched-data validation is zod, all installed in `add-word-lookup`. stories are deferred to `add-word-lookup`.
