# Tasks

## 1. Check the schema version in the tests

- [x] 1.1 Add a case to `src/app/data/dictionary-schemas.node.test.ts` that reads `data/generated/manifest.json` and expects its `schemaVersion` to be `SCHEMA_VERSION`. verify it passes with `bun run test`, and fails when `SCHEMA_VERSION` is bumped locally (then revert).

## 2. Remove the runtime gate

- [x] 2.1 Remove `DataVersionGate` from `src/app/app.tsx` (and its import), and delete `src/app/components/data-version-gate.tsx` and its test. update the `App` jsdoc, which names the data version check. verify the app tests still pass with `bun run test`.
- [x] 2.2 Delete `src/lib/check-schema-version.ts` and its test. verify no imports remain with `bun run typecheck`.
- [x] 2.3 Remove any mention of the gate in `AGENTS.md` and `docs/` (grep for "version gate" and "check-schema-version"). verify the grep finds nothing outside `openspec/changes/archive/`.
- [x] 2.4 Run `bun run format`, `bun run lint`, `bun run typecheck`, `bun run test` and `bun run e2e`. verify all pass.

## Workflow follow-up

- Run `/code-review` and the `spec-checker` agent before archiving.
- Archive the change and sync the `app-layout` and `dictionary-data` specs once merged.
