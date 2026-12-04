# copy-arabic Specification

## Purpose

lets a learner copy the Arabic word at the top of a word, root or pattern view in one tap, in the form they are reading, with clear feedback.

## Requirements

### Requirement: Copy button on entry headings
The heading of a word, root or pattern view SHALL have a copy button in the top corner of its header, out of the way so the Arabic and the lines under it stay centred. Its accessible name SHALL name what it copies, and it SHALL be a real button with a touch target of at least 44px. A heading beside another entry (the wide right pane) SHALL have its own button for its own Arabic.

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
After a copy the app SHALL confirm it with a short message in a floating chip that rises from behind the search pill, without moving the page content, and that a screen reader announces politely. The copy button SHALL show a done icon while the confirmation shows. If the copy fails (the clipboard is blocked or unavailable) the chip SHALL say so and say what to do instead, and the app SHALL NOT throw or show a raw error. With reduced motion the chip SHALL fade in and out and not move.

#### Scenario: success
- **WHEN** a copy succeeds
- **THEN** the button shows a done icon, the chip says "Copied" and a screen reader hears it, then both go back after a couple of seconds

#### Scenario: no layout shift
- **WHEN** the chip appears or goes
- **THEN** nothing on the page moves

#### Scenario: repeated presses
- **WHEN** the user presses the button again before the chip has gone
- **THEN** the chip stays and its time restarts, and the word is copied again

#### Scenario: failure
- **WHEN** the browser refuses the clipboard write
- **THEN** the chip says the copy did not work and that the word can be selected and copied by hand, stays about six seconds, and the page is otherwise unchanged

#### Scenario: moving to another entry
- **WHEN** the user opens another entry while the chip is showing
- **THEN** the chip is gone and does not carry over

#### Scenario: reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** the chip appears and goes without sliding
