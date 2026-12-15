# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
