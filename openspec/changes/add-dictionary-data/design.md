# Design

## Context

see proposal.md for why. the repo has no code yet, so this change also sets the first conventions: typescript on bun (your new-repo order), vitest for tests. the app scaffold (vite, react, tailwind) arrives later in `add-app-shell` and sits on top of what is laid down here.

the source is the kaikki.org arabic dump (jsonl, 868 MB, 233k lines). measured on it: 196k lines are conjugated verb forms with no structured pointer to their lemma, about 27k are usable lemmas, and the lemma `forms` lists are the reliable way to build the forms index. roots live in `ar-root` / `ar-rootbox` etymology templates. verb lemmas expose their form (I to X) in an `ar-conj` template and a vocalised head word. dump shape, checked against the real file when `fetch` first ran (the fixture mirrors it):
- `word` is unvocalised (`كتاب`). the vocalised headword is the first entry in `forms` tagged `canonical`.
- romanisation is a `forms` entry whose tags include `romanization`, with a latin `form`.
- verb form is a tag on the canonical form: `form-i` to `form-xiii`, plus `form-iq` style tags for quadriliterals.
- roots: `ar-root` and `ar-rootbox` hold the root as one space-separated string in arg `1` (`"ك ت ب"`). some carry arg `2` (a second root, e.g. `ق ل ي` and `ق ل و`), or flags like `nocat` and `notext`. task 5.1 decides what to do with more than one root.
- form-only entries have `senses[].form_of`. `forms` can also hold junk rows (`no-table-tags`).

the spike scripts that produced these numbers are python in a session scratchpad, so they are a reference to port from, not code to keep.

## Goals / Non-Goals

**Goals:**
- one shared normalisation used by build and app, so they cannot drift.
- inference methods that are pure, individually scored, and switched off by the build if they miss their bar.
- deterministic output so a data refresh shows up as a readable git diff.

**Non-Goals:**
- loading the data in the app (hashed assets, caching). that is `add-app-shell` and `add-word-lookup`.
- search logic, clitic stripping, ranking.
- running the build in ci. it is a manual command, and ci only checks the committed output is valid.

## Decisions

### 1. typescript on bun, in this repo

```
rhizai/
  src/lib/                (new)  shared pure code, imported by pipeline and app
    arabic/normalise.ts         the one normalisation
    schema.ts                   SCHEMA_VERSION + data types
  pipeline/                (new)  build-time code, never shipped to the browser
    fetch.ts  build.ts  stream.ts
    extract/  infer/  patterns/  emit/
  data/curated/            (new)  hand-written inputs
    root-glosses.json  patterns.json
  data/generated/          (new)  committed output + manifest.json
  .cache/                  (new)  the dump, gitignored
```

why: the normalisation has to be identical in build and search, and one implementation makes that true by construction. one toolchain, tests live with the code. alternatives: a python script (spike code already works, but the normalisation would exist twice, which is the exact drift the spec forbids, plus a second toolchain), or a separate pipeline repo (cross-repo versioning for a rarely-run script, not worth it).

cost: the spike logic has to be ported. the spike's scores are the parity target: verb form rule 2156 of 2224, verbal noun inheritance 304 of 317, noun patterns 1330 of 1377 gated. the port should land within a few points of these, and big gaps mean a porting bug.

### 2. stream the dump, load nothing whole

read line by line with node's `readline` over a file stream (works in bun, no dependency). only kept fields are held in memory per lemma. an 868 MB file is never parsed in one go.

### 3. inference as a registry of pure methods

each method is `{ name, bar, run(lemma, context) }`, returning a root or nothing. the build runs enabled methods in a fixed order and stops at the first root. an accuracy step then feeds every lemma that already has an explicit root through the same method, with that lemma's own root removed from the attestation counts (leave-one-out), and compares. if a method scores under its bar, the build fails and names it.

order matters for output, so it is fixed: explicit, verb form rules, verbal noun or participle inheritance, noun patterns, weak-slot attestation. noun patterns are data (the template table) plus one matcher, so adding a pattern is a data change. a pattern is enabled only if it clears the per-pattern bar when scored.

weak-slot attestation is in the permitted list because it scored 95%. the non-past-vowel rule scored 84% overall and is not in the list. the clear-vowel subset (ū gives و, ī gives ي) was scored on its own in task 9.2 and cleared the bar, so it is enabled as its own method (see below).

verb form rules, ported (task 6.2): the real dump scores 2126 of 2171 answered (97.9%) on the 6,715 lemmas with an explicit root, against the spike's 2156 of 2224 (96.9%). the rule reads the form tag on the canonical headword and the vocalised past tense, and gives no answer when a stem letter is alef or alef maqsura, or the stem is not three letters. most of the 45 misses are a final ي where wiktionary has و (`بَلِيَ`), which the weak-slot method in group 9 is meant to settle, so they are left for it. a few are wrong explicit roots in the dump (`جَذَرَ` listed as `ج د ر`).

inheritance, ported (task 7.1): the dump names the source verb as a vocalised word in `form_of`, so the method looks it up by headword instead of parsing the gloss text. scored on the real dump with explicit verb roots only, it gets 436 of 437 answered (99.8%), against the spike's 304 of 317 (95.9%). with verb-form roots added it is 578 of 584 (99.0%). the build should score it with the verb-form roots included, since that is what it sees when it runs. a word whose named verbs disagree gets nothing, and a verb with no root passes nothing on. methods now run one at a time over every lemma, so a later method reads roots an earlier one found.

noun patterns, ported (tasks 8.1 and 8.2): 33 templates matched on the vocalised headword's letters (long vowels and doubling count, short vowels do not). on the real dump 23 of the 33 clear the per-pattern gate (90% and at least 8 checkable examples). the method scores 1664 of 1703 answered (97.7%) against the spike's 1330 of 1377 (96.6%), and would give about 4,900 unrooted lemmas a root. a root counts as attested when another lemma has it as an explicit root. a loanword is one whose etymology has a `bor`, `bor+`, `lbor` or `slb` template with a source language that is not arabic. the plural patterns (`فعائل`, `مفاعيل`) have no examples because plurals are in the forms index, not lemmas, and `فعلاء` and `أفعال` miss the bar. nouns and adjectives only, and any root with alef, alef maqsura, waw or yeh is dropped, in line with the non-goal on weak nouns.

weak slots, ported (tasks 9.1 and 9.2): attestation alone scored 240 of 259 (92.7%), under the 95% bar, so it would have failed the build. split by form, form I verbs were 107 of 123 (87%) and forms II to X were 132 of 134 (98.5%). so attestation is limited to forms II to X (132 of 134, 98.5%), and form I goes to the clear-vowel rule instead, which reads the vowel before the weak letter in the verb's non-past row (`يَقُولُ` gives و, `يَبِيعُ` gives ي) and gives nothing for an alef or alef maqsura (`يَخَافُ`). it scores 208 of 213 (97.7%), so it clears the bar and is on. the permitted-methods requirement in the spec now lists it. together they answer for 347 lemmas that have an explicit root, against the spike's 256. a homograph rule (drop the root another verb with the same spelling has) was tried and did nothing, since homographs often share a root, so it is not in.

patterns, assigned (tasks 10.1 and 10.2): the curated file has 18 patterns, 9 verb forms (I to VIII and X, IX is rare) and 9 noun patterns. each noun entry names a matcher template and a vocalised display. a noun gets a pattern when its root is regular, exactly one curated template gives that same root from its letters, and its vowels match the display's, since `مَفْعَل` (a place, `مَكْتَب`) and `مُفْعِل` (a doer, `مُكْتِب`) have the same letters. the sukun and the last letter's ending are ignored in that comparison. a verb carries its form whatever its root, which is how i read "verbs carry their form" next to the weak-root rule for words matched by template. a pattern with no lemma is left out and ids count the patterns in use. examples take one lemma per root, explicit roots first. there is no frequency data, so examples are alphabetical and can be obscure (`أَبَّ`), which the ui change may want to improve. on the real dump about 9,300 of 31,321 lemmas get a pattern. the meanings are drafts for review.

real build (tasks 12.1 and 12.2), on the 2026.10.30 dump: 31,321 lemmas, 2,798 roots, 18 patterns, 293,791 form keys. 2.11 MB after brotli (lemmas 0.87, forms 1.20, roots 0.04), under the 3 MB budget with descriptive keys, so no key shortening is needed. root sources: 6,715 explicit, 3,340 verb forms, 3,985 inherited from the verb, 2,943 noun patterns, 305 weak slot, 215 clear vowel, 13,818 no root known. every method clears its 95% bar (97.7% to 99.0%). a second run gave identical files. about 17 MB raw is committed, a bit over the 10 MB first guessed.

### 4. data shape

```
lemmas.json   [ { headword, partOfSpeech, glosses[], transliteration?,
                  rootId?, rootSource?, patternId?, pageTitle? } ... ]   ids are array indexes
forms.json    { normalisedForm: [ [lemmaId, labelId?] ... ] }
labels.json   [ "plural", "feminine singular", ... ]   labelId is an index into this
roots.json    [ { letters, memberIds[], gloss? } ... ]
patterns.json [ { template, meaning, exampleIds[] } ... ]
manifest.json { dataVersion, pipelineVersion, schemaVersion, source, licence }
```

keys are descriptive, not single letters (repo convention, descriptive names everywhere). the spike's ~1.5 MB used compact keys, so the real cost of descriptive ones is unmeasured. brotli handles repeated key names well, and the 3 MB budget check (task 11.2) is the guard. if it goes over, shorten keys on disk only and map them back in one loader, and drop form labels for low-value forms first. the forms index stays as tuples, since it has ~290k keys.

form labels (measured on the real dump): the first version kept every tag combination and reached 3.77 MB brotli, over budget. two changes got it to 1.93 MB total (lemmas 0.73, forms 1.20). (1) labels leave out table internals (`triptote`, `sound-form`, `ar-infl-*`) and tags that add little for a learner searching an unvocalised form: case, definiteness, and the default verb tags `active`, `indicative`, `perfective`, `imperfective`. (2) a lemma keeps a label for a key only when it has exactly one reading of it. unvocalised verb forms are often several at once (`كتبت` is first, second and third person), so those get no label rather than a misleading one. a lemma's own headword is also a key, with no label.

lemma count: the real dump gives 31,321 lemmas, above the spike's ~27k. a "form-only" entry is dropped only when every glossed sense is a form-of and none is a verbal noun or participle (tags `noun-from-verb`, `participle`). those two stay because they are derived words and task 7.1 inherits roots from them.

a root's `letters` are its wiktionary page title (`ك ت ب`), so roots carry no separate title. a lemma's `pageTitle` is the dump's `word` (unvocalised), which differs from the vocalised headword.

`rootSource` records explicit or the method name, which the ui uses for the small "inferred" marker. types are declared with `type`, not `interface`, enforced by biome.

### 5. versions

- schema version: an integer constant in `src/lib/schema.ts`, imported by both the pipeline and the app. the app compares it with the manifest.
- pipeline version: its own semver constant in `pipeline/`, bumped by hand when rules change. it is not the app version, because data can change when the app does not release, and release-please bumps the app version by itself later.
- data version: the dump date as calver (`2026.10.30`). `fetch` writes it to a small sidecar next to the dump from the response's Last-Modified header, and `build` reads it, with a flag to override and an error if neither exists.

### 6. determinism

stable sort of lemmas by (normalised word, pos, source order), sorted object keys, no timestamps anywhere (the manifest has no build time for this reason), fixed json formatting. the size check uses node's built-in `zlib` brotli, so no dependency.

### 7. generated data is committed, and marked

`data/generated/` is committed and flagged `linguist-generated` in `.gitattributes`, so github collapses it in diffs. a refresh is: `fetch`, `build`, read the printed coverage and score summary, commit the data (plus a pipeline version bump if rules changed), open a pr.

### 8. tests

- unit tests with vitest for normalisation, the pattern matcher, each verb form rule, and the version and manifest logic.
- a hand-written fixture dump of a few dozen lines covering the spec scenarios (inflected form only, no gloss, borrowed word, ambiguous form, malformed line). hand-written because the real dump is not in the repo.
- the accuracy check against the real dump is a build step, not a unit test, because it needs the 868 MB file.
- ci runs lint, typecheck, unit tests and a check that the committed manifest's schema version matches the code.

### 9. new tooling

the only additions are typescript, vitest and biome as dev dependencies, plus bun as the runtime. typescript and vitest are your stated defaults for new repos. biome (lint and format, apache-2.0) was chosen over oxlint and eslint, which would each need a separate formatter. no runtime dependencies. testing library and playwright arrive with `add-app-shell`.

## Risks / Trade-offs

- [the precision numbers were measured on words that already have a wiktionary root, which are probably more regular than the ones we infer for, and the pattern bar was picked on the same data] → the real precision on new words is likely lower. mitigation: a manual spot-check task, where you review about 50 random inferred roots before the data is trusted, plus the "inferred" marker in the ui.
- [explicit roots can themselves be wrong or belong to another homograph, e.g. `نَسَخَ` listed as `ن ز ع`] → accepted, since the spec says explicit wins. the accuracy check will show it as a small baseline of disagreement, so scores stay a little below 100% even for a perfect rule.
- [kaikki changes its field names or format between dumps] → the fixture plus format validation fail loudly on a bad dump instead of producing a quietly empty dataset.
- [form labels push the dataset over budget] → the budget check fails the build, with the fallback above.
- [no frequency data in the build, so common-word coverage is not tracked there] → the build only reports counts by root source. the frequency list's licence is unchecked, so it was used for measurement in the spike only and is not part of the build.

## Migration Plan

first change, nothing to migrate. refresh procedure is in decision 7. rollback is reverting the data commit, since the app and data are bundled at deploy time.

## Spot-check result (task 12.4)

jimmy checked 50 inferred roots, 10 from each of the five inference methods (seed 1, `bun pipeline/spot-check.ts`), by eye against each word's wiktionary page. result: 50 right, 0 wrong, 0 unsure. read it with its limits in mind:
- it is a visual check by a beginner of arabic, using the page's root box, its conjugation header and category line, or the verb a noun comes from. it is not a linguist's review.
- wiktionary is also the source the rules were built and scored on, so this is a consistency check, not an independent one. the sources in the next section are the independent route.
- 50 words with none wrong only says the true error rate is probably under about 6% (the rule of three, 3 in 50). it does not confirm the 95% to 99% leave-one-out scores, and 10 per method is too few to say anything about one method alone.
- the sample is random across each method's inferred lemmas, so it is not weighted towards common words.

## Cross-check sources (task 12.3)

independent sources that could check inferred roots and pattern meanings. nothing here is used yet, jimmy decides first. licences come from search results and docs pages, not the repos, so each needs a look at the actual files before anything is built on it. the shipped data is cc by-sa 4.0.

| source | what it has | licence (as reported) | use |
|---|---|---|---|
| [camelmorph msa](https://github.com/CAMeL-Lab/camel_morph) | a modern standard arabic morphology database of over 100k lemmas, six-table buckwalter style | data cc by 4.0, code mit ([paper](https://aclanthology.org/2024.lrec-main.240.pdf)) | best fit. cc by can go into a cc by-sa work, so it could validate and even ship. not confirmed: that it carries a root field per lemma, and that it is not derived from the gpl database below |
| [camel tools databases](https://camel-tools.readthedocs.io/en/latest/_sources/api/morphology/database.rst.txt) (`calima-msa-r13`) | the older msa database behind camel tools | gpl v2 (r13), s31 needs a paid ldc sama licence | validation only, never shipped. gpl data should not be mixed into cc by-sa output |
| [quranic arabic corpus](https://corpus.quran.com/faq.jsp) | a root on every quranic word, about 1,650 roots | gpl, and its faq asks for non-commercial research use with a citation | small sanity check on classical words only. validation only, and the non-commercial term needs a read first |
| [lane's lexicon](https://laneslexicon.github.io/faq.html) | the 1863 to 1893 classical dictionary, organised by root | the original is very likely public domain, the digital text (perseus, tufts) has its own terms ([hawramani copy](https://arabiclexicon.hawramani.com/william-edward-lane-arabic-english-lexicon/) cites cc by-sa 3.0 for its text) | root to word check for classical vocabulary, not modern words. needs the perseus terms confirmed |
| [noor-ghateh](https://zenodo.org/records/18138582), [noor-sharaye](https://reference-global.com/article/10.5334/johd.572) | human-annotated classical arabic corpora with a root per token (about 223k and 205k tokens) | not checked | classical hadith text, so little overlap with a beginner's modern words |
| [root extraction corpus](https://thesai.org/Downloads/Volume8No5/Paper_29-Corpus_for_Test_Compare_and_Enhance_Arabic_Root.pdf) | about 12,000 roots and 720,000 word and root pairs | not stated | a paper's test set, access and licence unclear |

not found: licences for alkhalil and the buckwalter and sama analysers (sama is ldc, paid). hans wehr is in copyright. wiktionary is the source here, so it is not independent.

suggestion for jimmy, not a decision: start with camelmorph msa as a validation-only check against the 12.4 spot-check list, once its root field and licence chain are confirmed in the repo. use the quranic corpus and lane only as small extra checks. ship nothing from any of them without a separate decision.

## Open Questions

- how the app loads `data/generated/` (hashed asset import) is decided in `add-app-shell`. the shared `src/lib/` location may move when the vite scaffold lands, which is a mechanical rename.
- the curated pattern meanings (15 to 20) and the first batch of root glosses need writing. i can draft them and you review. tasks will include it.
