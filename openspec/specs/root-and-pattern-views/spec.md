# root-and-pattern-views Specification

## Purpose

defines what the root view and the pattern view show, and what they do when the data is thin.

## Requirements

### Requirement: Root header

The root view SHALL show a header with the label "Root", the root letters at hero size, the letters in Latin script, and a pill with the core idea when there is one. The pill SHALL use the root colours. A root with no core idea SHALL show the header without a pill.

#### Scenario: root with a core idea
- **WHEN** a root with a core idea is opened
- **THEN** the header shows the letters, the Latin letters and a pill with the core idea

#### Scenario: root without a core idea
- **WHEN** a root has no core idea
- **THEN** the header has no pill and nothing is guessed

### Requirement: Words of a root

The root view SHALL list the words built from the root, each as a row with its meaning, its transliteration, its pattern template when it has one, its part of speech and its Arabic. A long list SHALL start with a limited number of rows and offer a way to show all. When the root view is reached from a word, that word's row SHALL be highlighted.

#### Scenario: root with few words
- **WHEN** a root has fewer words than the limit
- **THEN** all of them are listed and there is no show-all control

#### Scenario: root with many words
- **WHEN** a root has more words than the limit
- **THEN** the limit is listed first and a control shows the rest

#### Scenario: current word highlighted
- **WHEN** the root view is open for a word
- **THEN** that word's row is highlighted, and the highlight is not shown by colour alone

#### Scenario: row without a pattern
- **WHEN** a member word has no pattern
- **THEN** its subtitle shows the transliteration and the part of speech, and no pattern

#### Scenario: row subtitle
- **WHEN** a member word has a pattern
- **THEN** its subtitle shows the transliteration, the pattern template and the part of speech, and not the pattern's meaning

### Requirement: Pattern header

The pattern view SHALL show a header with the label "Pattern", the template at hero size, and a pill with its plain meaning, in the pattern colours.

#### Scenario: pattern opened
- **WHEN** a pattern is opened
- **THEN** the header shows the template and its meaning

### Requirement: Examples of a pattern

The pattern view SHALL list example words that use the pattern, from different roots, each as a row with its meaning, its transliteration, its root and its Arabic. When the view is reached from a word, that word's row SHALL be highlighted if it is one of the examples.

#### Scenario: examples listed
- **WHEN** a pattern is opened
- **THEN** its example words are listed with their roots

#### Scenario: current word is not an example
- **WHEN** the pattern view is open for a word that is not one of the examples
- **THEN** no row is highlighted

### Requirement: Source link for roots

The root view SHALL end with a source line linking to the Wiktionary page for the root. The pattern view SHALL end with a line saying the pattern meanings are written for the app and not taken from Wiktionary.

#### Scenario: root source
- **WHEN** a root view is shown
- **THEN** its source line links to the Wiktionary page named by the root letters

#### Scenario: pattern source
- **WHEN** a pattern view is shown
- **THEN** it says the meaning is written for the app and has no Wiktionary link

### Requirement: Order of a root's words

The root view SHALL list words with a plain meaning before words that only point at another word, such as "verbal noun of ...". Among words with a plain meaning, the root's basic verb SHALL come first, then words that are not verbs, then the other verbs in the order of their forms. Words that rank the same SHALL keep the order the data gives them.

#### Scenario: meanings before notes
- **WHEN** a root has a word that only says "verbal noun of ..." and a word with a plain meaning
- **THEN** the word with the plain meaning is listed first, whatever order the data has them in

#### Scenario: basic verb first
- **WHEN** a root has a basic verb, other verbs and nouns, all with plain meanings
- **THEN** the basic verb is first, then the nouns and adjectives, then the other verbs by form

#### Scenario: notes behind show all
- **WHEN** a root has more words than the limit and some only point at other words
- **THEN** those words are after the plain-meaning words, so they appear under show all

#### Scenario: same order every time
- **WHEN** two words rank the same
- **THEN** they keep the order the data gives them
