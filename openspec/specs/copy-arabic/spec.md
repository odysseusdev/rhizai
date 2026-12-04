# copy-arabic Specification

## Purpose

lets a learner copy the Arabic word at the top of a word, root or pattern view in one tap, in the form they are reading, with clear feedback.

## Requirements

### Requirement: Copy button on entry headings
The heading of a word, root or pattern view SHALL have a copy button next to the Arabic. Its accessible name SHALL name what it copies, and it SHALL be a real button with a touch target of at least 44px. A heading beside another entry (the wide right pane) SHALL have its own button for its own Arabic.

#### Scenario: a button on every entry heading
- **WHEN** a word, root or pattern view is open
- **THEN** its heading has a copy button whose name includes the Arabic it copies

#### Scenario: two headings on wide screens
- **WHEN** a word is open on the left and its root on the right
- **THEN** each heading has its own button and each copies its own Arabic

### Requirement: What is copied
The button SHALL copy the heading's Arabic exactly as the reading mode shows it. Full and vowels modes SHALL copy it with harakat. Bare mode SHALL copy it without harakat. Transliteration SHALL never be copied.

#### Scenario: full or vowels mode
- **WHEN** the mode is full or vowels and the user presses the button on كَتَبَ
- **THEN** the clipboard holds كَتَبَ

#### Scenario: bare mode
- **WHEN** the mode is bare and the user presses the button on كَتَبَ
- **THEN** the clipboard holds كتب

#### Scenario: mode changes
- **WHEN** the user changes the reading mode and then copies
- **THEN** the clipboard follows the new mode

### Requirement: Feedback
After a copy the app SHALL confirm it in text that a screen reader announces politely, and show it for a short time. If the copy fails (the clipboard is blocked or unavailable) the app SHALL say so and say what to do instead, and SHALL NOT throw or show a raw error.

#### Scenario: success
- **WHEN** a copy succeeds
- **THEN** the button shows a done icon and a polite status says "Copied", then both go back after a couple of seconds (the failure message stays a little longer, about six, since it asks the person to do something)

#### Scenario: repeated presses
- **WHEN** the user presses the button again before the status has gone
- **THEN** the status restarts and the word is copied again

#### Scenario: failure
- **WHEN** the browser refuses the clipboard write
- **THEN** the status says the copy did not work and that the word can be selected and copied by hand, and the page is otherwise unchanged

#### Scenario: moving to another entry
- **WHEN** the user opens another entry while a status is showing
- **THEN** the status is gone and does not carry over to the new heading
