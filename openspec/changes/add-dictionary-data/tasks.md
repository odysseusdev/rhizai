# Tasks

each group is one commit (scope `data` unless noted) and works on its own. i propose each commit message and wait for your approval before committing. generated files and fixtures do not count against the ~400 line guide.

## 1. Tooling and conventions

- [x] 1.1 Create `package.json` (bun), `tsconfig.json` and a vitest config, with `typecheck` and `test` scripts. verify `bun run typecheck` and `bun run test` pass on an empty project.
- [x] 1.2 Add biome for lint and format (decided: apache-2.0, actively released, one tool for both). check its a11y rule coverage against `eslint-plugin-jsx-a11y` before the app shell relies on it. verify `bun run lint` passes.
- [x] 1.3 Add a ci workflow running lint, typecheck and tests. verify the yaml parses and its commands match the package scripts. (`.gitignore` and `.gitattributes` now come from the repo foundations commit, which also adds the `.cache/` and `data/generated/**` entries.)

## 2. Shared core: normalisation and schema

- [x] 2.1 Implement `src/lib/arabic/normalise.ts` with the rules in the dictionary-data spec. verify unit tests cover each spec scenario: harakat ignored, أ إ آ ا folded, ة/ه and ى/ي folded, and the same output for the same input.
- [x] 2.2 Add `src/lib/schema.ts` with `SCHEMA_VERSION` and the data types from design decision 4. verify `bun run typecheck` passes and a test asserts the constant is an integer.

## 3. Reading the dump

- [x] 3.1 Implement `pipeline/stream.ts`, a line-by-line jsonl reader with clear errors for a missing file and for a bad line (naming the line number), writing no output on failure. verify tests for the missing-file and malformed-line scenarios.
- [x] 3.2 Add a hand-written fixture dump (a few dozen lines: lemma with gloss, no-gloss lemma, form-only entry, borrowed word, ambiguous form, verbs of several forms, root templates). verify the reader streams all fixture lines in order.
- [x] 3.3 Implement `pipeline/fetch.ts`: download the dump to `.cache/` and write a sidecar with the dump date from Last-Modified. verify a unit test covers the date-to-calver conversion (`2026-10-30` gives `2026.10.30`) and one real run produces the sidecar.

## 4. Lemmas and forms index

- [x] 4.1 Extract lemmas: drop form-only entries and no-gloss entries, keep up to three glosses and the transliteration. verify fixture tests for the three lemma scenarios in the spec.
- [x] 4.2 Build the forms index from each lemma's own forms, keyed by normalised form, with labels, returning every candidate for an ambiguous key. verify fixture tests for resolve, ambiguous and unknown form.
- [x] 4.3 Emit `lemmas.json` and `forms.json` in the compact shape from the design. verify a round-trip test: load the emitted files and look up `كاتبون` to get `كَاتِب` with its label.

## 5. Explicit roots, root entries and source links

- [ ] 5.1 Read explicit roots from the `ar-root` and `ar-rootbox` templates and attach them to lemmas, marked explicit. verify fixture tests, including that explicit wins over any later inference.
- [ ] 5.2 Build root entries with member lists, and drop roots with no members. verify fixture tests for both spec scenarios.
- [ ] 5.3 Add `data/curated/root-glosses.json` with a loader and validator (no duplicate keys, roots written as letters). draft the first batch of common roots for Jimmy to review. verify the validator tests and that a root with no entry ends up with no gloss.
- [ ] 5.4 Record the wiktionary page title on each lemma and root for source links. verify a fixture test that the title is present and correct.

## 6. Inference engine and accuracy check, with verb form rules

- [ ] 6.1 Build the method registry, leave-one-out scoring harness and bar config, and make the build fail when an enabled method is under its bar. verify tests with a stub method above and below its bar.
- [ ] 6.2 Implement the verb form rules for forms I to X as the first method, recording provenance. verify unit tests per form, and that scored on the real dump it lands near 2156 of 2224 (parity target, within a few points).

## 7. Verbal noun and participle inheritance

- [ ] 7.1 Implement inheritance from the verb named in the gloss of a verbal noun, active participle or passive participle. verify fixture tests, including a noun whose verb has no root staying unrooted, and a real-dump score near 304 of 317.

## 8. Noun patterns

- [ ] 8.1 Add the noun pattern template table and the matcher in `pipeline/patterns/`. verify unit tests per template, including shadda doubling and long-vowel letters.
- [ ] 8.2 Implement noun pattern inference with the attestation rule, the loanword exclusion and the ambiguity rule, and per-pattern scoring with the 90% and 8-example gate. verify fixture tests for each spec scenario, and a real-dump score near 1330 of 1377 gated.

## 9. Weak-slot attestation

- [ ] 9.1 Implement weak-slot filling by attested root, returning nothing when both letters are attested. verify fixture tests and a real-dump score near 242 of 256.
- [ ] 9.2 Try the clear-vowel non-past rule (ū gives و, ī gives ي) as its own method and score it. enable it only if it clears 95%, otherwise leave it out and note the score in design. verify the recorded score matches what the build prints.

## 10. Patterns and examples

- [ ] 10.1 Add `data/curated/patterns.json` (about 15 to 20 patterns with plain-english meanings). draft for Jimmy to review. verify a validator test and that every entry matches a template in the matcher.
- [ ] 10.2 Assign patterns by the spec rules: a curated pattern and a regular root only, and the form (I to X) for verbs. build `patterns.json` with example lemmas across different roots. verify fixture tests for regular, weak or quadriliteral root, and uncurated match.

## 11. Manifest, determinism, budget and refresh docs

- [ ] 11.1 Emit `manifest.json` (data version from the sidecar, pipeline version constant, schema version, source and licence) with a flag to override the date and an error if neither is available. verify tests for each field and the missing-date error.
- [ ] 11.2 Make output deterministic (stable sort, sorted keys, no timestamps) and add the brotli size check that fails over 3 MB. verify a test that builds the fixture twice and compares files, and a test for the over-budget failure.
- [ ] 11.3 Print the coverage summary (lemmas by root source) and each method's score. verify the summary output on the fixture.
- [ ] 11.4 Write `docs/data-refresh.md` covering fetch, build, reading the summary, committing and bumping the pipeline version. verify by following it start to finish on a clean checkout.

## 12. Real-data run and checks

- [ ] 12.1 Run `fetch` and `build` on the real dump, confirm every enabled method clears its bar, the size is under budget, and a second run produces identical files. verify the printed scores and a clean `git status` after the second run.
- [ ] 12.2 Commit the generated data. verify `data/generated/` is reported as generated and the manifest holds `2026.10.30`.
- [ ] 12.3 Research independent sources that could cross-check inferred roots and pattern meanings (coverage, licence, whether usable for validation only or also for shipping). report findings and let Jimmy decide before any is used. verify the findings are written into design.md with sources linked.
- [ ] 12.4 Spot-check: Jimmy reviews about 50 random inferred roots (a script prints a list) and we record the result. verify the count of wrong ones is written into design as the real-world check on the 95 to 97% figure.
- [ ] 12.5 Run `openspec validate add-dictionary-data --strict`. verify it passes.

## Workflow follow-up

- Run `/code-review` and the `spec-checker` agent before handing over, and fix what they find.
- Archive the change once the pr is merged.
