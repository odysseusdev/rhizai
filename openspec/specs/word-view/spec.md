# word-view Specification

## Purpose

defines what the word view shows for a dictionary word, and which parts are left out when the data for them is missing or unreliable.

## Requirements

### Requirement: Entry header

The word view SHALL show a header with the part of speech as a small label, the Arabic at hero size, the transliteration when there is one, and a single pill with the meaning. The pill SHALL show the meaning alone, with no prefix.

#### Scenario: word with all parts
- **WHEN** a word with a transliteration and glosses is opened
- **THEN** the header shows the label, the Arabic, the transliteration and a pill with its meaning

#### Scenario: word with no transliteration
- **WHEN** a word has no transliteration
- **THEN** that line is left out and the rest of the header keeps its order

#### Scenario: several glosses
- **WHEN** a word has more than one gloss
- **THEN** the pill shows them in order, separated by commas

### Requirement: Formula line

The word view SHALL show a formula line, the root with its core idea, plus the pattern with its meaning, equals the word's meaning, only when both the root's core idea and the pattern's meaning are known. It SHALL never show half of it. The root part and pattern part SHALL use the root and pattern colours.

#### Scenario: both parts known
- **WHEN** a word has a root with a core idea and a pattern with a meaning
- **THEN** the formula line is shown

#### Scenario: root without a core idea
- **WHEN** a word's root has no core idea
- **THEN** no formula line is shown

#### Scenario: no pattern
- **WHEN** a word has no pattern
- **THEN** no formula line is shown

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

### Requirement: Root and pattern pills

When a word has a root or a pattern, the word view SHALL show each as a link to its own view, in the root and pattern colours. A word with no root or no pattern SHALL show nothing in its place, with no placeholder and no wrong guess.

#### Scenario: word with a root and pattern
- **WHEN** a word has both
- **THEN** each appears as a link that opens its view

#### Scenario: word with no known root
- **WHEN** a word has no root
- **THEN** no root link is shown and the page says nothing about a missing root

### Requirement: Source line

At the end of the word view the app SHALL show a source line crediting Wiktionary and the licence, linking to the exact Wiktionary page for the word.

#### Scenario: source link
- **WHEN** a word with a page title is shown
- **THEN** the source line links to that Wiktionary page, and opens it as an external link

#### Scenario: no page title
- **WHEN** a word has no page title
- **THEN** the source line shows the credit and licence without a link

### Requirement: Meanings are kept apart from notes
The word view SHALL show a word's plain meanings in the meaning pill, and any notes that only point at another word or form, such as "verbal noun of ...", SHALL be listed under it in smaller, muted text. When a word has only notes, they SHALL be shown in the pill.

#### Scenario: a word with a meaning and notes
- **WHEN** a word has the glosses "verbal noun of ..." and "book"
- **THEN** the pill says "book" and the note is listed under it
