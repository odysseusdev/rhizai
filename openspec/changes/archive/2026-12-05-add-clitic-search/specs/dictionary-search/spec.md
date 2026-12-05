# Spec Delta

## MODIFIED Requirements

### Requirement: Result order and limit
Within words, exact matches SHALL come before words reached by taking attached particles or pronouns off the query, which SHALL come before matches on the start of a word, which SHALL come before other matches. A group SHALL show at most a fixed number of results, with the total still counted, so a short query never fills the screen.

#### Scenario: exact before partial
- **WHEN** a query exactly matches one word and starts several others
- **THEN** the exact match is first

#### Scenario: attached before partial
- **WHEN** a query has an attached particle, and also starts some other words
- **THEN** the word found by taking the particle off is listed before the words the query only starts

#### Scenario: very short query
- **WHEN** a one-letter query matches thousands of words
- **THEN** only the capped number is listed and the page stays responsive

## ADDED Requirements

### Requirement: Attached particles and pronouns
When an Arabic query is not the spelling or an inflected form of any word, the app SHALL also try it with attached particles taken off the front (و ف, then ب ك ل, then ال, ل with ال as لل, and س) and attached pronouns taken off the back (ي ني نا ك كما كم كن ه ها هما هم هن), alone or together. A word SHALL be a result when what is left is exactly its spelling or one of its inflected forms. A word found this way SHALL NOT count as the exact match and SHALL NOT be opened on its own.

#### Scenario: prefix
- **WHEN** a user searches `بالكتاب`
- **THEN** the word `كِتَاب` is a result

#### Scenario: conjunction and article
- **WHEN** a user searches `والكتاب`
- **THEN** the word `كِتَاب` is a result

#### Scenario: pronoun
- **WHEN** a user searches `كتابها`
- **THEN** the word `كِتَاب` is a result

#### Scenario: both ends
- **WHEN** a user searches `وكتابهم`
- **THEN** the word `كِتَاب` is a result

#### Scenario: not a word
- **WHEN** a user searches letters whose stem is not in the dictionary, with or without particles
- **THEN** no word is added, and the no-matches message is shown if nothing else matched

#### Scenario: never the exact match
- **WHEN** a query is found only by taking a particle off
- **THEN** the results are a list and no entry opens on its own

#### Scenario: partial words
- **WHEN** a user has typed part of a word after a particle
- **THEN** no word is found by taking the particle off, since the stem has to match exactly

#### Scenario: harakat typed
- **WHEN** a user searches `بِالكِتَابِ` with harakat
- **THEN** the results are the same as for `بالكتاب`

### Requirement: Direct matches are not taken apart
A query that is a word's spelling or an inflected form SHALL NOT have particles or pronouns taken off, so words that start with a particle letter keep their own meaning.

#### Scenario: a word that starts with a particle letter
- **WHEN** a user searches `كتاب`
- **THEN** only the word and its forms are results, and `تَاب` is not added because the query starts with ك

### Requirement: Letters a pronoun hides
When a pronoun is taken off the back, the app SHALL also try the stem with a ت put back as ة, a ا put back as ى, and, for a stem ending in و, without it, so that `كتابتها`, `مستشفاه` and `أبوه` reach `كِتَابَة`, `مُسْتَشْفَى` and `أَب`.

#### Scenario: hidden ة
- **WHEN** a user searches `كتابتها`
- **THEN** the word `كِتَابَة` is a result

#### Scenario: hidden ى
- **WHEN** a user searches a word ending in ى with a pronoun, such as `مستشفاه`
- **THEN** the word ending in ى is a result

#### Scenario: the five nouns
- **WHEN** a user searches `أبوه`
- **THEN** the word `أَب` is a result
