# Spec Delta

## MODIFIED Requirements

### Requirement: Searched form callout
When the user reached a word by searching an inflected form, the word view SHALL show a callout below the formula line naming the form searched, its transliteration when known, and what kind of form it is. When the data has no label for the form, it SHALL say it is a form of the word. When the user reached the word because particles or pronouns were attached to it, the callout SHALL name the text searched and say what was attached at the start and at the end, in English.

#### Scenario: labelled form
- **WHEN** a user opens a word after searching `كاتبون`, which the data labels as a plural
- **THEN** the callout names the form they searched and says it is the plural

#### Scenario: unlabelled form
- **WHEN** the searched form has no label
- **THEN** the callout says it is a form of this word

#### Scenario: attached particle
- **WHEN** a user opens `كِتَاب` after searching `بالكتاب`
- **THEN** the callout names `بالكتاب` and says the word has "in the" at the start

#### Scenario: attached particle and pronoun
- **WHEN** a user opens `كِتَاب` after searching `وكتابها`
- **THEN** the callout says the word has "and" at the start and "her" at the end

#### Scenario: searched the word itself
- **WHEN** the search text matches the word's own headword
- **THEN** no callout is shown

#### Scenario: opened without a search
- **WHEN** a user opens a word from a link with no search text
- **THEN** no callout is shown
