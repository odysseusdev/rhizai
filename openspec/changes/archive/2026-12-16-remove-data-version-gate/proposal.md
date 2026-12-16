# Proposal

## Why

the app checks at start that the dataset's schema version matches the one it understands, and shows a full-screen "This version of rhizai can't read the dictionary data" screen when they differ. that check can never fail for a user. the manifest it reads is imported when the app is built, so it is baked into the same bundle as the app's schema version, from the same commit. the dictionary files are imported the same way and deploy with it. an old cached bundle carries its old manifest along with its old schema version, so it still agrees with itself.

the only way to reach the screen is to build from a commit where the schema version changed and the data was not rebuilt. that is a mistake in the repo, and it should fail ci, not ship a page that tells users to reload.

## What Changes

- the start-up schema version check and its full-screen error screen are removed. the app always opens straight into the frame.
- a test checks that the committed dataset's manifest has the schema version the code expects, so a mismatch fails `bun run test` (and ci) before it can deploy.
- a dictionary file that does not match its expected shape is still caught at runtime by the existing per-file check, which shows the inline error with a retry. that is unchanged.

non-goals:
- no change to the manifest's contents or the pipeline. the manifest keeps its schema version field.
- no change to how dictionary files are fetched, checked or retried.
- no new runtime check in place of the removed one.

UX states and accessibility: one screen and its "Reload" button go away. no new text, states or focus behaviour. the existing per-file error with retry is the runtime error state, as before.

## Capabilities

### New Capabilities

none.

### Modified Capabilities

- `app-layout`: the "Data version check" requirement is removed.
- `dictionary-data`: the "Dataset manifest" requirement's mismatch scenario becomes a build-time check, failing the tests instead of the app refusing the data.

## Impact

- app: `src/app/components/data-version-gate.tsx` and its test are removed, and `app.tsx` no longer wraps the app in it.
- shared code: `src/lib/check-schema-version.ts` and its test are removed, since only the gate uses them.
- tests: one new test comparing `data/generated/manifest.json`'s schema version with the code's.
- no dependency, data or pipeline change.
