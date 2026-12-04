# dictionary-loading Specification

## Purpose

defines how the app gets the dictionary files into the browser, checks them, and what the user sees while that happens or when it fails.

## Requirements

### Requirement: Load on first need

The app SHALL fetch the dictionary files the first time search or an entry needs them, not before the first screen shows. The landing screen SHALL appear without waiting for them. Once loaded, the files SHALL be reused for the rest of the visit without fetching again.

#### Scenario: landing opens first
- **WHEN** a user opens the root url
- **THEN** the landing screen shows straight away and no dictionary file is needed to show it

#### Scenario: first search
- **WHEN** a user starts typing in the search pill for the first time
- **THEN** the app fetches the files it needs and shows results once they arrive

#### Scenario: later searches
- **WHEN** a user searches again after the files have loaded
- **THEN** no new fetch happens and results appear straight away

#### Scenario: opening an entry link directly
- **WHEN** a user opens the url of a word, root or pattern
- **THEN** the app fetches the files and shows that entry once they arrive

### Requirement: Loading state

While the dictionary files are loading, any view that needs them SHALL show a loading state that says what is happening, and SHALL keep the search pill usable so typed text is not lost.

#### Scenario: slow connection
- **WHEN** the files are still loading and the user has typed a query
- **THEN** the results area shows a loading message and the query stays in the pill

#### Scenario: loading finishes
- **WHEN** the files finish loading while a query is in the pill
- **THEN** results for that query replace the loading message without the user retyping

### Requirement: Load failure and retry

If a dictionary file cannot be fetched, the view that needs it SHALL show an inline message saying the dictionary did not load and what to do, with a retry action. It SHALL NOT show a raw error or stack trace, and the rest of the frame SHALL keep working.

#### Scenario: network failure
- **WHEN** a file request fails
- **THEN** the results or entry area shows a plain message and a retry button, and the bottom bar still works

#### Scenario: retry succeeds
- **WHEN** a user activates retry and the request now succeeds
- **THEN** the loading state shows and then the view the user was after appears

### Requirement: Unexpected file contents

The app SHALL check each dictionary file's shape when it arrives. A file that does not have the expected shape SHALL be treated the same as a failed load, and no partial data SHALL be used.

#### Scenario: malformed file
- **WHEN** a fetched file is not valid json or does not match the expected shape
- **THEN** the load-failure message is shown and nothing from that file is used

#### Scenario: valid files
- **WHEN** every file matches the expected shape
- **THEN** the app uses them without any visible check
