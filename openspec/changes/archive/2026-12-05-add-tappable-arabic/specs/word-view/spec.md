# Spec Delta

## ADDED Requirements

### Requirement: Arabic in text links to its entry
Arabic in a word's meaning line, the notes under it, "More meanings" and "Etymology" SHALL be a link when the dictionary has that word. A link SHALL open the one word whose spelling, with its vowels as written, is exactly the text, and failing that the one word whose spelling without vowels is the text. Arabic that matches nothing SHALL stay plain.

#### Scenario: a word named in a note
- **WHEN** a user opens `كِتَاب`, whose note says "verbal noun of كَتَبَ"
- **THEN** `كَتَبَ` in the note is a link that opens the word `كَتَبَ`

#### Scenario: a word named in an etymology
- **WHEN** a user opens a word with an etymology that names another word the dictionary has
- **THEN** that word is a link in the etymology

#### Scenario: no match
- **WHEN** the arabic in the text is not in the dictionary
- **THEN** it is shown as plain arabic, as before

### Requirement: Shared spellings and phrases
When several words match the text, or the text is only an inflected form, the link SHALL open the search results for that text. A run of several Arabic words that does not match as a whole SHALL be tried word by word.

#### Scenario: several words share the spelling
- **WHEN** the arabic in the text matches several words, or only an inflected form
- **THEN** the link opens the search results for that text

#### Scenario: a phrase
- **WHEN** a run of several arabic words does not match as a whole
- **THEN** each word is linked on its own where it matches

### Requirement: What does not link
A single letter SHALL NOT be a link, and a word SHALL NOT link to itself on its own page. Result rows, root and pattern lists and the forms row SHALL NOT hold these links. Before the dictionary has loaded, nothing SHALL link.

#### Scenario: single letter
- **WHEN** the text names an arabic letter on its own
- **THEN** it is not a link

#### Scenario: its own page
- **WHEN** a word's note names the word itself
- **THEN** that arabic is not a link

### Requirement: How these links look and read
These links SHALL show as a dotted underline in the text colour, and SHALL be real links that work with the keyboard and name the arabic they open. The arabic SHALL still follow the reading mode, so a link in the bare mode shows no harakat but opens the same word. Arabic in the meaning line and the notes SHALL be shown in the arabic face like the other arabic on the page.

#### Scenario: keyboard
- **WHEN** a user tabs through a word's page
- **THEN** each link takes focus in turn, shows a focus ring, and Enter opens it

#### Scenario: reading mode
- **WHEN** the reading mode is bare and a link names `كَتَبَ`
- **THEN** the link shows `كتب` and still opens `كَتَبَ`
