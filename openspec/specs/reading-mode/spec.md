# reading-mode Specification

## Purpose

defines the three reading modes for arabic and transliteration, the button that switches them, and how the chosen mode is remembered.

## Requirements

### Requirement: Three reading modes

The app SHALL have three reading modes: full (harakat and transliteration), vowels (harakat only) and bare (plain script, no transliteration). Harakat on with transliteration off is deliberately not a mode. The mode SHALL apply to all arabic and transliteration in the app, not per screen.

#### Scenario: full
- **WHEN** the mode is full
- **THEN** arabic is shown with its harakat and transliteration is shown

#### Scenario: vowels
- **WHEN** the mode is vowels
- **THEN** arabic is shown with its harakat and transliteration is hidden

#### Scenario: bare
- **WHEN** the mode is bare
- **THEN** arabic is shown without harakat and transliteration is hidden

#### Scenario: arabic that has no harakat
- **WHEN** the mode is vowels or full and the arabic has no harakat
- **THEN** it is shown as it is

### Requirement: Mode button

The reading-mode button SHALL cycle full, vowels, bare, then back to full. It SHALL show `حَ` for full and vowels, and `ح` for bare, with a tiny label naming the mode, and SHALL announce the current mode to screen readers. its accessible name is "Reading mode: " plus the label ("Reading mode: Full"), and a polite live region announces the new mode after each press.

#### Scenario: cycling
- **WHEN** a user activates the button three times from full
- **THEN** the mode goes vowels, bare, full

#### Scenario: announcing
- **WHEN** a screen reader focuses the button
- **THEN** it hears the current mode, and hears the new mode after activation

### Requirement: Mode persistence

The reading mode SHALL persist per device. It SHALL fall back to full when storage is unavailable or holds an unknown value.

#### Scenario: reload
- **WHEN** a user sets bare and reloads
- **THEN** the mode is still bare

#### Scenario: storage unavailable
- **WHEN** local storage cannot be read or written
- **THEN** the mode is full, cycling still works for the session and no error is shown

#### Scenario: unknown stored value
- **WHEN** storage holds a value that is not a mode
- **THEN** the mode is full

### Requirement: Mode in settings

The reading mode SHALL also be selectable in Settings as Full, Vowels or Bare. The Settings control and the bottom bar button SHALL be one setting: changing either updates the other, the saved value and all Arabic in the app.

#### Scenario: two controls, one mode
- **WHEN** a user sets Vowels in Settings, closes it and presses the button
- **THEN** the mode goes from vowels to bare, and Settings shows Bare when reopened
