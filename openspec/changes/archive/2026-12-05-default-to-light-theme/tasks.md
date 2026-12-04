# Tasks

## 1. Light by default

- [x] 1.1 Make light the default in `theme.ts`, and update the no-flash script in `index.html` so only a saved "dark", or a saved "system" on a dark device, starts dark. verify the theme unit tests (default, unknown value, storage unavailable) and the test that checks `index.html` against `theme.ts`.
- [x] 1.2 Keep the browser theme colour in step with the shown theme: one meta tag in `index.html`, set by the no-flash script and by the theme provider. verify a unit test for the provider and an e2e check that it follows the app and not the device.
- [x] 1.3 Update the e2e theme tests for the new default, and run lint, typecheck, unit tests, e2e and `openspec validate default-to-light-theme --strict`. verify all pass.

## Workflow follow-up

- check by hand on a dark phone: the first open is light, the menu's dark and system still work, and the status bar matches.
- archive with `/openspec-archive-change` once the pr is merged, and sync the specs.
