# dictionary-data Specification

## Purpose

defines the static dictionary dataset the app loads: its entries, the forms index, roots, patterns, the shared arabic normalisation, and the manifest that versions it. the app reads this and nothing else at runtime.

## Requirements

### Requirement: Lemma entries

The dataset SHALL contain one entry per dictionary lemma, with its arabic headword, part of speech, up to three english glosses, a transliteration when the source has one, and a reference to its root and pattern when known.

#### Scenario: lemma with gloss and transliteration
- **WHEN** the dataset is built from a lemma that has glosses and a transliteration
- **THEN** its entry carries the headword, part of speech, glosses and transliteration

#### Scenario: lemma with no gloss
- **WHEN** a source lemma has no english gloss
- **THEN** it is left out of the dataset

#### Scenario: inflected-form entries are not lemmas
- **WHEN** a source entry is only an inflected form of another word
- **THEN** it is not a lemma entry, and is reachable through the forms index instead

### Requirement: Forms index

The dataset SHALL include an index from normalised inflected forms to the lemmas they belong to, keeping the form label (such as plural or past tense) when the source provides one.

#### Scenario: inflected form resolves to its lemma
- **WHEN** the index is queried with the normalised form of `كاتبون`
- **THEN** it returns the lemma `كَاتِب` and the label "plural"

#### Scenario: ambiguous form returns every candidate
- **WHEN** a normalised form belongs to more than one lemma
- **THEN** the index returns all of them, with none dropped

#### Scenario: unknown form
- **WHEN** the index is queried with a form it does not hold
- **THEN** it returns no candidates

### Requirement: Arabic normalisation

The system SHALL define one normalisation for arabic text, used both to build the dataset and to match queries: ignore harakat and tatweel, treat أ إ آ ا as one letter, ة as ه, and ى as ي.

#### Scenario: harakat are ignored
- **WHEN** `كَاتِب` and `كاتب` are normalised
- **THEN** both give the same key

#### Scenario: letter variants are folded
- **WHEN** `أكل`, `إكل` and `اكل` are normalised
- **THEN** all three give the same key

#### Scenario: build and search agree
- **WHEN** the same string is normalised for the build and for a search query
- **THEN** the results are identical

### Requirement: Roots and their members

The dataset SHALL include a root entry for every root that has at least one member lemma, listing those members and a curated core-idea gloss when one exists.

#### Scenario: root with a curated gloss
- **WHEN** a root has an entry in the curated gloss file
- **THEN** its root entry carries that gloss

#### Scenario: root without a curated gloss
- **WHEN** a root has no entry in the curated gloss file
- **THEN** its root entry has no gloss, and none is guessed

#### Scenario: root with no members
- **WHEN** no lemma maps to a root
- **THEN** no root entry exists for it

### Requirement: Patterns and examples

The dataset SHALL include pattern entries, each with a curated plain-english meaning and a list of example lemmas across different roots, for the curated set of common patterns only.

#### Scenario: curated pattern
- **WHEN** a pattern is in the curated set
- **THEN** its entry has the curated meaning and its example lemmas

#### Scenario: uncurated pattern match
- **WHEN** a word matches a pattern that is not in the curated set
- **THEN** no pattern entry is created and the word shows no pattern

### Requirement: Source reference

Each lemma and root entry SHALL carry enough information to link to the exact wiktionary page it came from.

#### Scenario: lemma source link
- **WHEN** the app builds a source link for a lemma
- **THEN** the entry holds the page title needed for the link

### Requirement: Dataset manifest

The build SHALL emit a manifest with the dictionary data version (the dump date, e.g. `2026.10.30`), the pipeline version, the schema version, the data source and its licence. it SHALL NOT contain a build time, so rebuilds stay identical. the committed dataset's schema version SHALL match the one the code expects, checked by the tests rather than at runtime.

#### Scenario: manifest present
- **WHEN** the dataset is built
- **THEN** a manifest with all of those fields ships alongside it

#### Scenario: schema the app does not understand
- **WHEN** the committed manifest's schema version is not the one the code expects
- **THEN** the tests fail, naming both versions, so the mismatch cannot be deployed

### Requirement: Reproducible output

The build SHALL give byte-identical output when run twice on the same dump and the same pipeline version.

#### Scenario: rebuild with unchanged inputs
- **WHEN** the build runs twice with the same dump and pipeline
- **THEN** every output file is identical between the runs

### Requirement: Size budget

The files the search loads (lemmas, forms index, roots, patterns, labels and manifest) SHALL stay under 3 MB compressed (brotli). Each detail file SHALL stay under 600 KB compressed. The build SHALL fail if either limit is passed and SHALL report which file and its size.

#### Scenario: within budget
- **WHEN** the search files are 3 MB or less and each detail file is 600 KB or less
- **THEN** the build succeeds

#### Scenario: over budget
- **WHEN** the search files together are over 3 MB
- **THEN** the build fails and reports the size

#### Scenario: a detail file over its limit
- **WHEN** a detail file is over 600 KB
- **THEN** the build fails and names the file and its size

### Requirement: Build input errors

The build SHALL stop with a clear error, and write no partial output, when the dump is missing, unreadable or not in the expected format.

#### Scenario: dump missing
- **WHEN** the build is pointed at a dump file that does not exist
- **THEN** it stops with an error naming the missing file and leaves existing output untouched

#### Scenario: malformed dump line
- **WHEN** a line of the dump is not valid json
- **THEN** the build stops with an error that names the line number

### Requirement: Dump fetch

The fetch step SHALL download kaikki's raw wiktextract dump of english wiktionary and keep only the entries for the chosen languages (today arabic, `lang_code` `ar`), writing them to the local dump the build reads, with a sidecar holding the data version taken from the download's `Last-Modified` date. It SHALL write nothing but the filtered dump and its sidecar.

#### Scenario: arabic entries kept
- **WHEN** the dump is fetched
- **THEN** the local dump holds every arabic entry of the raw dump, in the raw dump's order, and no entry of another language

#### Scenario: same data as the per-language file
- **WHEN** the build runs on a dump fetched this way and on the per-language file from the same extract date
- **THEN** the generated files are byte-identical

#### Scenario: data version from the download date
- **WHEN** the download's `Last-Modified` header is `Fri, 30 Oct 2026 20:48:24 GMT`
- **THEN** the sidecar's data version is `2026.10.30`

### Requirement: Dump fetch errors

The fetch step SHALL stop with a clear error, and leave any existing dump and sidecar as they were, when the download fails, has no usable date, is not valid gzip, or holds no entries for the chosen languages.

#### Scenario: download fails
- **WHEN** the server answers with an error status or the connection drops part way
- **THEN** fetch stops with an error naming the url, and the previous dump and sidecar are unchanged

#### Scenario: no arabic entries
- **WHEN** the download completes but holds no arabic entries
- **THEN** fetch stops with an error saying no entries were found for the language, and writes no empty dump

#### Scenario: no date
- **WHEN** the download has no `Last-Modified` header, or one that is not a date
- **THEN** fetch stops with an error saying the dump date is unknown, before writing anything

### Requirement: Detail files
The dataset SHALL include three detail files for the word view, keyed by lemma: the meanings past the first three, the etymology text, and the word's forms, each with its vowelled Arabic and a plain label. The forms SHALL be limited to what a learner uses: for a noun or adjective one form per label (not every case ending or possessive), and for a verb its principal parts. Each lemma SHALL carry a flag for which detail files hold something for it, so the app knows without fetching them.

#### Scenario: a word with an etymology
- **WHEN** the dataset is built from a lemma whose source entry has an etymology
- **THEN** the lemma is flagged, and the etymology file holds its text under the lemma's id

#### Scenario: a noun's forms
- **WHEN** the dataset is built from a noun with a plural and several case-ending variants of it
- **THEN** the forms file holds one plural form with the label "plural"

#### Scenario: a verb's forms
- **WHEN** the dataset is built from a verb
- **THEN** the forms file holds its principal parts and not its full conjugation table

#### Scenario: a lemma with no details
- **WHEN** a lemma has no extra meanings, etymology or forms
- **THEN** it has no flag and no entry in any detail file
