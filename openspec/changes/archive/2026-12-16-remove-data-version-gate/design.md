# Design

## Context

- `src/app/app.tsx` imports `data/generated/manifest.json` and wraps every provider below the theme in `DataVersionGate`, which calls `checkSchemaVersion(manifest, SCHEMA_VERSION)` from `src/lib/check-schema-version.ts`.
- the dictionary files come in through vite `?url` imports in `src/app/data/dictionary-files.ts`, hashed and deployed with the bundle. each is checked with zod when fetched (`parseDataFile`), and a failure shows the inline error with a retry.
- `src/app/data/dictionary-schemas.node.test.ts` already reads the real `data/generated/` files in the node test project and checks them against the zod schemas.
- the manifest is still used by `about-dialog.tsx` and `source-line.tsx`, so it stays.

## Goals / Non-Goals

**Goals:**
- a schema mismatch in the repo fails `bun run test`.
- remove the runtime gate and the code only it uses.

**Non-Goals:**
- no change to the zod file checks or their error and retry states.

## Decisions

1. **the check moves to a node test next to the other real-data checks.** add a case to `dictionary-schemas.node.test.ts` that reads `data/generated/manifest.json` and expects its `schemaVersion` to equal `SCHEMA_VERSION`. it sits with the tests that already check the committed files against what the code expects, and vitest's failure message shows both numbers.
   - alternative: a check in the pipeline's build. rejected, since the build already writes `SCHEMA_VERSION` into the manifest itself. the mistake is changing the code without rebuilding, which only a test over the committed file catches.
   - alternative: keep `checkSchemaVersion` and call it from the test. rejected, a plain `toBe` says the same with less code.
2. **`check-schema-version.ts` is removed with the gate.** nothing else imports it.
3. **no replacement screen.** if a bad build ever shipped, the zod checks would still refuse the files that changed shape and show the inline error.

## Risks / Trade-offs

- [someone deploys without running the tests] → the zod file checks still stop a file with a changed shape from being read. the only loss is the full-screen message, which a correct build never shows.
