## ADDED Requirements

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

## MODIFIED Requirements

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
