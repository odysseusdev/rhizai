# Proposal

## Why

rhizai is a root-first arabic dictionary, but there is no dictionary yet. the source (a wiktionary-derived dump from kaikki.org) is 868 MB, mostly conjugation tables, and only about 26% of its lemmas carry a root. the app needs a small, searchable dataset where roots and patterns are present for the words a beginner actually meets, and where we can tell how much to trust each root.

spikes on the real dump showed this is workable client-side: about 27k lemmas and a 275k-key forms index come to roughly 1.5 MB compressed. they also showed roots can be inferred for most common words at about 95 to 97% precision, so long as we measure that and keep provenance.

## What Changes

- a build-time pipeline turns the kaikki arabic dump into a trimmed dataset the app loads as static files: lemmas, an inflected-forms index, roots with their member words, and patterns.
- every word carries where its root came from: explicit (wiktionary), or inferred (derived by rule). the app can then show a small "inferred" marker on derived roots.
- roots are inferred only by methods that scored at or above the precision bar against known roots. the pipeline re-scores them on every run, and a drop below the bar fails the build.
- words with no root, for any reason, are marked "no root known". rootless words and missing data are deliberately not told apart.
- arabic text is normalised for matching (harakat ignored, alif/hamza, ة/ه and ى/ي folded) and the forms index maps inflected forms back to their base lemma.
- a small set of common patterns (about 15 to 20) gets curated plain-english meanings written for the app.
- the output ships a manifest: dictionary data version (the dump date, e.g. `2026.10.30`), pipeline version and schema version, so the app can show the data version and refuse data it does not understand.

## Capabilities

### New Capabilities

- `dictionary-data`: the trimmed dataset the app loads (lemmas, forms index, roots, patterns), its normalisation rules, and the manifest with data, pipeline and schema versions.
- `root-and-pattern-inference`: how roots and patterns are taken from wiktionary or derived by rule, the precision bar a method must meet, the provenance recorded per word, and the accuracy check that guards it.

### Modified Capabilities

none. this is the first change, there are no existing specs.

## Non-goals

- no ui. loading, empty and error screens belong to the changes that consume the data. this change only defines the error the data can raise (schema mismatch).
- no search ranking or live-results behaviour, and no clitic stripping (و ف ب ل ك + ال). the spike found 12% of common tokens match no lemma without it, so it is logged for `add-word-lookup`.
- no inference for weak or hollow nouns, or quadriliteral verbs. quadriliteral derivation scored 73%, below the bar.
- no automatic refresh. the pipeline is run by hand when we choose to.
- the 868 MB dump is never committed.

## UX states and accessibility

no screens here, so no direct wcag impact. two things the ui must handle later, recorded so they are not lost:

- schema mismatch: the app needs a clear error state when the data version is not one it understands.
- no-root state: one generic message ("no root, or wiktionary does not have it yet", with a link to contribute).

## Impact

- new build-time code and tests for the pipeline. language and location are a design decision (the repo has no code yet).
- new static data files and a manifest in the app's build output.
- sets the dataset shape that `add-app-shell` (about modal versions) and `add-word-lookup` (search and word view) read.
- no new runtime dependencies expected. any pipeline dependency is raised in design with alternatives.

## Decisions from exploring

- the generated data is committed to the repo (about 10 MB raw, regenerated only on a manual refresh) and marked as generated. ci and deploys never need the dump.
- root core-idea glosses ("writing") come from a small hand-curated file for the most common roots. a root with no entry gets no gloss, so the formula line stays hidden for it.
- the shipped dictionary data stays under cc by-sa 4.0, including derived roots and the curated pattern meanings, and the attribution covers it. the licence for rhizai's own code is a separate decision, handled with repo setup and not here.
