# Spec Delta

## ADDED Requirements

### Requirement: Following a word named in text
Following a link to a word named in another word's text SHALL open that word the same way choosing it in a result list does, with no search text carried over, and its heading SHALL take focus. On wide screens the word SHALL load in the left pane. Following a link to search results SHALL show the results for that text, with the text in the search pill.

#### Scenario: narrow
- **WHEN** a user on a narrow screen follows a word named in a note
- **THEN** that word's view opens and its heading has focus

#### Scenario: wide
- **WHEN** a user on a wide screen follows a word named in the left pane
- **THEN** that word replaces the one in the left pane and its root and pattern load on the right

#### Scenario: search results
- **WHEN** a user follows a link whose text matches several words
- **THEN** the results for that text are shown and the pill holds the text

#### Scenario: no search carried over
- **WHEN** a word is opened this way
- **THEN** no "You searched" callout is shown, and nothing is added to the recent searches
