# AGENTS.md

instructions for any coding agent in this repo. existing repo conventions win over anything here.

## stack
- typescript (strict) on bun. biome for lint and format. vitest for tests.
- right now: a build-time data pipeline plus shared pure code. the app (vite, react, tailwind) arrives later in the `add-app-shell` change.
- no runtime dependencies. adding any package needs a check with Jimmy first.

## commands
- dev: `TODO` (no app yet)
- build: `bun run build` (data from a fetched dump, see `docs/data-refresh.md`), fetch the dump first with `bun run fetch`
- lint: `bun run lint` (format and autofix: `bun run format`)
- typecheck: `bun run typecheck`
- unit tests: `bun run test`
- e2e tests: `TODO` (playwright arrives with the app shell)

## structure
- `src/lib/` shared pure code, imported by both the pipeline and the app (normalisation, schema types). nothing in here touches node or the dom.
- `pipeline/` build-time code, never shipped to the browser. `fetch`, `build`, `stream`, plus `extract/`, `infer/`, `patterns/`, `emit/`.
- `data/curated/` hand-written inputs. `data/generated/` committed pipeline output, never edit by hand.
- `.cache/` the wiktionary dump, gitignored, never committed.
- `openspec/` specs and changes. `docs/` design handoff and refresh docs.
- dependencies point toward the base: `src/lib/` never imports from `pipeline/`.
- keep together what changes together: unit tests sit next to the code as `*.test.ts`. e2e tests go in a top-level `e2e/` once they exist.
- the root holds only config and docs.

## code
- formatting: biome decides (2 spaces, double quotes, semicolons). run `bun run format` before handing over.
- file names: kebab-case everywhere.
- names: full and descriptive, in code and in generated data keys. no single-letter names and no shortening for the sake of it. only widely known abbreviations like `id`, `url`, `api`.
- types: declare with `type`, not `interface` (biome enforces this).
- exports: named by default. no re-export `index.ts` files. export only what's used elsewhere.
- comments: full JSDoc on every function, with `@param` and `@returns`. single-line `/** */` on consts and types. `//` only where the logic isn't obvious.
- typescript: `strict` plus `noUncheckedIndexedAccess`. explicit types on variables, parameters, return types. avoid `any`; narrow with checks and use `satisfies` instead of casting. a real `as` needs a `//` saying why. never `as any`, `as unknown as X`, or `!` without a reason.
- named functions use the `function` keyword. arrow functions are fine as callbacks.
- `const` unless reassignment is genuinely needed. prefer immutable updates over mutation.
- es modules only, `async`/`await` over promise chains.
- errors: never swallow them. handle them, or rethrow with useful context. the pipeline fails loudly with a clear message and writes no partial output.
- determinism: pipeline output must be byte-identical on a rerun. stable sorts, sorted keys, no timestamps.
- security: no secrets committed or logged. sanitise before rendering any HTML.
- logging: no stray `console.log`. the pipeline's printed score and coverage summary is the one intended output.

## testing
- tests exist, so keep them current. always test logic with no ui (normalisation, extraction, inference, validators), and write a failing repro test first for bug fixes.
- the pipeline's fixture dump is hand-written because the 868 MB real dump is not in the repo. accuracy checks against the real dump are a build step, not a unit test.
- typecheck and lint always pass.

## ux (for the app, once it exists)
- accessibility: WCAG 2.2 AA minimum. touch targets at least 24px, ideally 44px.
- every async view has loading and error states. every list or collection has an empty state.
- messages say what happened and what to do next. never show raw errors or stack traces.
- responsive: mobile-first, no sideways scroll at 320px wide.
