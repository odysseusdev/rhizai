# word-details Specification

## Purpose

defines the collapsible rows on the word view (more meanings, etymology and forms): when each row shows, how it opens, how its file loads on demand with loading and error states, and how its content is displayed.

## Requirements

### Requirement: Detail rows on the word view
The word view SHALL show collapsible rows for a word's more meanings, its etymology and its forms, below the root and pattern pills and above the source line. Every row SHALL start closed. A row SHALL be left out when the word has nothing for it, and when none apply no rows SHALL show.

#### Scenario: rows start closed
- **WHEN** a word with more meanings, an etymology and forms opens
- **THEN** three rows show, each closed, and none of their content is visible

#### Scenario: a word with nothing extra
- **WHEN** a word has no extra meanings, no etymology and no forms
- **THEN** no detail rows show

#### Scenario: a word with only an etymology
- **WHEN** a word has an etymology and nothing else
- **THEN** only the etymology row shows

### Requirement: Opening and closing a row
Each row SHALL be a button that opens and closes it, work with the keyboard (Enter and Space), and tell assistive technology whether it is expanded. The chevron SHALL be decorative. The row SHALL be at least 44px tall. Opening and closing SHALL animate for about 200ms, and SHALL not animate when the user prefers reduced motion. Rows SHALL open and close independently, and a row's state SHALL reset when another word opens.

#### Scenario: opening with the keyboard
- **WHEN** a user focuses a closed row and presses Enter
- **THEN** the row opens, its button is marked expanded, and its content is shown

#### Scenario: another word opens
- **WHEN** a row is open and the user opens a different word
- **THEN** the rows of the new word start closed

#### Scenario: reduced motion
- **WHEN** the user prefers reduced motion and opens a row
- **THEN** the content appears with no height animation

### Requirement: More meanings row
The More meanings row SHALL list the word's meanings beyond the first three that the dictionary holds for it, one per line, in their original order. Notes that only point at another word or form (such as "verbal noun of ...") SHALL follow the same rule as the main meanings and sit apart from plain meanings.

#### Scenario: extra meanings listed
- **WHEN** a user opens More meanings on a word that has meanings past the third
- **THEN** each extra meaning is listed in order

### Requirement: Etymology row
The Etymology row SHALL show the word's etymology text as Wiktionary words it, as plain text, with Arabic inside it shown in the Arabic face. It SHALL NOT be rendered as HTML.

#### Scenario: etymology shown whole
- **WHEN** a user opens Etymology on a word that has one
- **THEN** the whole text is shown as plain text

#### Scenario: markup in the text
- **WHEN** an etymology contains angle brackets or HTML
- **THEN** it is shown as the literal characters and is not interpreted

### Requirement: Forms row
The Forms row SHALL list the word's forms, each with its Arabic and a plain label such as "plural" or "feminine". Arabic in the list SHALL follow the reading mode. The searched form, when the search was an inflected form, SHALL be marked in the list.

#### Scenario: a noun with a plural
- **WHEN** a user opens the forms row of a noun that has a plural
- **THEN** the plural is listed with its label

#### Scenario: the searched form
- **WHEN** a user arrives by searching an inflected form and opens the forms row
- **THEN** that form is marked in the list, with more than colour

#### Scenario: reading mode without vowels
- **WHEN** the reading mode hides vowels
- **THEN** the forms show without vowels

### Requirement: Forms row name
The Forms row SHALL be named "Plurals and forms" for a noun or adjective, "Conjugation" for a verb, and "Forms" for any other part of speech. A verb's row SHALL list its principal parts: the past, present and command forms, the verbal noun and the participles.

#### Scenario: a noun
- **WHEN** a noun has a forms row
- **THEN** it is named "Plurals and forms"

#### Scenario: a verb
- **WHEN** a verb has a forms row
- **THEN** it is named "Conjugation" and lists its principal parts with labels

### Requirement: Loading the details
Each row's data SHALL load the first time that row is opened, and SHALL NOT delay the first search or the first view of a word. Which rows a word has SHALL be known without loading anything, so the rows show straight away. Until a row's data arrives the open row SHALL show a loading state. When it fails the open row SHALL show a plain message and a "Try again" button, with no raw error text, and the rest of the word view SHALL stay usable. Data already fetched SHALL be reused.

#### Scenario: rows show before anything loads
- **WHEN** a word with details opens
- **THEN** its rows show closed at once, and no detail file has been requested

#### Scenario: details still loading
- **WHEN** a user opens a row and its data has not arrived
- **THEN** that row shows a loading state and the rest of the word view is unchanged

#### Scenario: details fail to load
- **WHEN** a row's data request fails
- **THEN** that row shows a message and "Try again", other rows still work, and retrying fetches again

#### Scenario: details already fetched
- **WHEN** a user opens the same kind of row on a second word
- **THEN** no new request is made
