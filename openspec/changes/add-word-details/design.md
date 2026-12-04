# Design

see proposal.md for why and what. this is how.

## Context

- the word view (`src/app/components/word-view.tsx`) shows the header, the meaning pill with notes, the formula line, the searched-form callout, the root and pattern pills and the source line. spacing between blocks is 24px (`gap-6`), inside a block 12px.
- the app loads five files up front (`lemmas`, `roots`, `patterns`, `labels`, `forms`), one TanStack Query each, enabled when the dictionary is first needed (`src/app/data/dictionary-provider.tsx`). the search needs all five. they come to 2.11 MB brotli, against a 3 MB budget.
- the pipeline keeps three glosses per lemma (`MAX_GLOSSES`), reads no etymology text (only etymology templates), and keeps forms only as a normalised index. so the data this change needs is not in the dataset and has to be extracted.
- the handoff (collapsible section rows) lists more meanings, "in Egyptian / Levantine", etymology and all forms, closed by default with a chevron, and says the forms label adapts to the part of speech.

## What the dump holds (measured on `kaikki-arabic.jsonl`, 2026-12-04)

| thing | what the dump has | brotli size of what we would ship |
|---|---|---|
| extra meanings | 3,049 of 28,507 lemmas have more than three glosses | 86 KB |
| etymology | text on 14,604 of those lemmas (about 90% of all Arabic entries) | 480 KB |
| every vowelled form | 128 MB raw, 3.6 MB brotli | too big on its own |
| forms, one per label, verbs as principal parts | 25,595 lemmas, 3.6 MB raw | 421 KB (first estimate, see below) |
| dialects | about 300 dialect-tagged senses in total | dropped (see decisions) |

the forms step by step, since the first numbers were far over: every vowelled form is 3.6 MB. dropping case and definiteness variants still left 1.9 MB, because case endings change the vowelled spelling (كِتَابٌ, كِتَابًا, كِتَابٍ), so the duplicates were not duplicates. keeping a noun or adjective's forms to one per label, and a verb's to its principal parts, gave an estimate of 421 KB. the real build is smaller still (194 KB), because the dump lists the plain plural and feminine forms as their own short rows, and the rule keeps only rows whose tags are all citation tags. the cost is that case endings and the full conjugation table are not shown.

## Goals / Non-Goals

**Goals**
- show more meanings, etymology and forms on the word view in rows that start closed.
- keep the first search and the first view of a word exactly as fast as today.
- keep the dataset reproducible and inside budget, with the new limits written down.
- every row works with a keyboard and a screen reader, and respects reduced motion.

**Non-Goals**
- no dialect row or second dump, no full conjugation table, no case endings.
- no change to search, and no rows on root or pattern views.
- no setting to open rows by default.

## Decisions

### 1. Three lazy files, not one

meanings (86 KB), etymology (480 KB) and forms (421 KB) are three files that load when their row is opened. one `details.json` would be about 1 MB and every first word view would pay for it, though most people open none of the rows. three files mean opening Etymology costs 480 KB and nothing else. each is a TanStack Query of its own like the existing files, enabled on demand, with `retry: false` and the same retry button pattern.

### 2. A flag on each lemma, so rows show without fetching

the rows appear when a word opens, so the app has to know what a word has without loading the detail files. each lemma gets an optional `detailFlags` number (a bitmask: 1 more meanings, 2 etymology, 4 forms), left out when it is 0. cost is small: about 25k lemmas with a short number each, which should add around 20 KB brotli to `lemmas.json` (to be measured in task 1.3). the constants live in `src/lib/schema.ts` so the pipeline and the app agree.

### 3. Detail file shape

each file is an object keyed by lemma id as a string, in numeric order, one key per line (like `forms.json`, so a refresh reads as a diff). values: meanings is `string[]`, etymology is `string`, forms is `[form, label][]` with the vowelled form and a plain label. ids are array indexes, so the existing caveat about ids moving after a data refresh applies unchanged, and the detail files are regenerated with the lemmas.

### 4. What the pipeline extracts

- **meanings**: glosses past `MAX_GLOSSES`, from the same flattened sense list, capped at a sensible number (to be set from the data in task 1.1, about ten). meanings keep the same note versus plain split the app already does at runtime.
- **etymology**: the dump's `etymology_text`, trimmed, with no change to its words. `SourceEntry` gains the field.
- **forms**: the entry's `forms` rows, using the existing `labelFor` rules so labels match the forms index. a noun, adjective or other word keeps the first form for each distinct label (dump order puts the plain nominative indefinite first), and only labels from a short allowed set (singular, dual, plural, feminine, masculine, collective, singulative, comparative, elative), with no possessive, person or pronoun rows. a verb keeps its principal parts: past third person masculine singular, non-past third person masculine singular, command second person masculine singular, the verbal noun and the participles. the exact tag rules are fixed in task 1.1 against the fixture dump and checked against the measured 421 KB.
- the headword's own form is dropped from its forms list, since it is already the heading.

### 5. Budgets

the existing 3 MB budget is about the files the search needs, and is kept as it is. the three detail files each get a 600 KB limit, since they load on demand, with room for the dump growing. the build reports each and fails on either. the spec's size requirement is modified to say this.

### 6. One disclosure component

`<DetailRow>` wraps shadcn `collapsible` (Base UI), added with the shadcn cli. there is no new npm package. it is a button with `aria-expanded` and `aria-controls`, the label on the leading side and a chevron on the trailing side (lucide `ChevronDown`, rotated when open, decorative), at least 44px tall. the panel animates height for about 200ms and is hidden, not just clipped, when closed. under `prefers-reduced-motion` there is no transition. it renders its content only when open, so a closed row never triggers a fetch. rows are separate, so more than one can be open.

### 7. Row state resets between words

the word view is keyed on the lemma id, so opening another word closes every row. a row's data is not lost, since the queries keep it, so reopening is instant.

### 8. Where the rows sit

below the root and pattern pills and above the source line, as one list with a hairline between rows, using the same 24px block rhythm. on wide screens they are in the left pane with the word, since they belong to the word.

### 9. Forms and the reading mode

forms and the searched form go through `<Arabic>`, so the reading mode removes vowels everywhere. the searched form is matched by normalising each listed form and comparing to the normalised `q`, and is marked with the highlight colour and the words "You searched this", not colour alone. etymology is plain text in a paragraph, and the Arabic runs inside it are cut out (`splitArabicRuns`) and shown through `<Arabic>`, so they follow the reading mode.

### 10. Security

etymology text comes from outside, so it is rendered as a text node, never as HTML, and there is a test that angle brackets show as written.

## look, after review

Jimmy reviewed the rows in the browser and the look settled as: the rows sit in one rounded card (`rounded-2xl`, card fill, hairline dividers, 56px rows), an open heading is semibold, and the content stays on the card with no tint. more meanings is a numbered list, etymology is plain text with roomy lines (no code styling on ancestor terms, tried and dropped), and each form is its own small bordered card with the label on the left and the Arabic large on the right. the searched form uses the accent fill plus the words "You searched this". the shared floating shadow was strengthened, the menu popover is rounder (`rounded-3xl`) and Arabic beside English in rows is nudged down 0.06em so it reads as centred.

glosses that Wiktionary repeats across senses are dropped in the pipeline (`entryGlosses`, pipeline 1.1.1), which fixed a doubled "female equivalent of" line.

## ui copy

in AGENTS.md's voice (sentence case, plain, friendly, Australian). these are new strings and need Jimmy's approval.

| where | string |
|---|---|
| rows | "More meanings", "Etymology" (both from the handoff) |
| forms row, noun or adjective | "Plurals and forms" |
| forms row, verb | "Conjugation" (the handoff says it adapts to part of speech) |
| forms row, anything else | "Forms" |
| a verb's list heading | none. the row is the heading. |
| loading a row | "Loading…" with a skeleton |
| row load error | "This didn't load. Check your connection and try again." and a "Try again" button |
| searched form marker | "You searched this" |
| a forms row with no forms | "No forms are listed for this word." (new, proposed by Claude, not yet approved) |

## Measured on the real build (task 1.3)

- `lemmas.json` 0.90 MB (was 0.87), forms 1.20, roots 0.04, patterns and labels under 0.01: the search files come to 2.14 MB against the 3 MB budget. the flag cost about 30 KB.
- detail files: `more-meanings.json` 0.09 MB (3,050 words), `etymology.json` 0.48 MB (15,296 words), `word-forms.json` 0.19 MB (17,657 words), each under its 0.60 MB limit.
- 234 of 7,514 verbs end up with no forms, and about half of nouns and adjectives have none (the dump only lists a plain plural or feminine for some). both are logged in the build summary.
- two builds in a row gave byte-identical files. `forms.json`, `roots.json`, `patterns.json` and `labels.json` are unchanged by this change, apart from the manifest's schema version (now 2) and pipeline version (now 1.1.0).

## Testing

- pipeline unit tests on the hand-written fixture dump: a lemma with extra meanings, etymology and forms, a noun with case variants (one form per label), a verb (principal parts only), a lemma with nothing, and byte-identical output on a rerun.
- schema tests for each file, and a test against the real generated files.
- component tests with MSW: rows closed by default, left out when the flag is off, open on click and Enter, a first open fetches only that row's file, the loading state, failure then retry, reuse across words, the searched form marked, reading mode, and etymology with markup shown literally.
- playwright: open and close a row with the keyboard, axe on the word view with rows open in both themes, no sideways scroll at 320px.

## Risks / Trade-offs

- [the trimmed forms leave out case endings and most of a verb's table, which some learners expect] → named in the proposal's non-goals. a full table is a later change with its own size problem (3.6 MB).
- [the tag rules for "principal parts" may miss a verb's form because the dump tags vary] → tested against real verbs in task 1.1, with a count of verbs that end up with no forms logged in the build summary.
- [stacked on `add-word-lookup`, which is not merged yet] → this branch is cut from it. rebase onto `main` once that PR merges.
- [etymology text is long for a few entries (the longest is about 2,000 characters)] → shown whole in the panel with normal wrapping, and the panel scrolls with the page.
- [ids move after a data refresh] → unchanged from `add-word-lookup`.

## Follow-ups (not in this change)

dialect rows from the Egyptian and Levantine dumps, a full conjugation table, an English meaning and a transliteration on each form in the Forms row (the data has labels only today, so this needs a pipeline and data change, to investigate once the rest of the plans are built), an option for rows to start open, and the follow-ups still open from `add-word-lookup` (clitic stripping, swipe, slide motion, filter chips, storybook).

## Open Questions

- the cap on extra meanings and the exact tag lists for forms are set from the real data in task 1.1.
- whether to show the form label in plain words beyond what the forms index already uses (for example "past, he"). the first cut uses the existing labels as they are.
