# Proposal

## Why

the word view now shows the meaning clearly, but a learner who wants more has nowhere to go. the handoff designed collapsible rows for this (more meanings, etymology, all forms) and `add-word-lookup` left them out because there was no real content to design against. the data now holds what is needed in the Wiktionary dump, but the app's dataset keeps only three glosses and no etymology, and its forms are stored without vowels, so none of it can be shown yet.

## What Changes

- the word view gets collapsible rows under the formula and pills, all closed by default, each with a chevron and an accessible expanded state:
  - **More meanings**: the meanings past the first three that the dataset keeps today.
  - **Etymology**: where the word comes from, as Wiktionary words it.
  - **All forms**: the word's forms with vowels and a plain label for each (for example "plural" or "past, first person singular"). the row's name follows the part of speech: "Plurals and forms" for a noun or adjective, "Conjugation" for a verb.
- a row is left out when the word has nothing for it. a word with no etymology has no Etymology row, and so on.
- the extra data is three new files (meanings, etymology, forms), kept out of the files the search needs. each loads the first time its row is opened, with its own loading and error state and a retry, so the first search is no slower and the dataset the search loads stays about the same size. each lemma gets a small flag saying which rows it has, so the rows show straight away without fetching anything.
- the pipeline writes the new files from the same dump, the schema version is bumped, and the app checks each new file's shape like the others.
- forms are trimmed to what a learner uses. a noun or adjective gets one form per label (the singular, dual, plural and feminine citation forms, without every case ending and possessive). a verb gets its principal parts, not the full conjugation table. a full table needs about 3.6 MB compressed on its own, so it is a later change if wanted.
- dialect rows ("in Egyptian / Levantine") are dropped from the design. the Arabic dump has about 300 dialect-tagged senses in total, so a row would almost always be empty. the Egyptian and Levantine dictionaries are separate Wiktionary dumps, which is a larger change of its own (see non-goals).

## Capabilities

### New Capabilities

- `word-details`: the collapsible rows on the word view, what each holds, when each is left out, and how their data loads.

### Modified Capabilities

- `dictionary-data`: the generated data gains three detail files (extra meanings, etymology and vowelled forms per word) and a per-word flag for which exist, the schema version changes, and the size budget is split between the files the search loads and the detail files.

## Non-goals

- no dialect row, and no second dump. a later change can add the Egyptian and Levantine dumps, which also needs a licence and attribution check.
- no change to search. etymology, extra meanings and forms are not searched, and the existing forms index stays as it is.
- no collapsible rows on the root or pattern views.
- no beginner and intermediate setting that changes which rows start open. every row starts closed.
- no clitic stripping, swipe or slide motion (still the follow-ups listed in `add-word-lookup`).
- no rewriting or summarising of Wiktionary text. etymology is shown as it is, with the source link already on the view.

## UX and accessibility

- new states: a row closed (default) and open, details loading, details failed with retry, and a word with no details at all, where no rows show.
- each row is a disclosure button with `aria-expanded`, a real heading level, and a touch target of at least 44px. the chevron is decorative. open and close is a height change with the chevron turning, about 200ms, and no motion at all when the user prefers reduced motion.
- forms and meanings are real lists. Arabic in forms goes through `<Arabic>` and stays at or above the size floors, and follows the reading mode (so a form can show without vowels in a mode that hides them).
- etymology is plain text, shown whole, and never rendered as HTML.

## Impact

- code: `pipeline/extract/` and `pipeline/emit/` (new extraction and file), `src/lib/schema.ts` (new types, version bump), `src/app/data/` (a lazy details query and schema), `src/app/components/` (the disclosure rows and their contents), the word view.
- data: three detail files are new and `lemmas.json` gains a flag per word. `data/generated/` is regenerated, and the other files should come out byte-identical apart from the manifest's schema version. `SCHEMA_VERSION` goes from 1 to 2. the files the search loads must stay under 3 MB brotli (2.1 MB today). the detail files get their own limit, because they load only on demand. measured sizes are in the design.
- dependencies: none. the disclosure uses the repo's shadcn on Base UI (collapsible), added through the shadcn cli, which adds no npm package.
- tests: pipeline unit tests against the fixture dump, schema tests, component tests with MSW, and a playwright check that a row opens and closes with the keyboard.
