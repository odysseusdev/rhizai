# Spec Delta

## ADDED Requirements

### Requirement: Mode in settings

The reading mode SHALL also be selectable in Settings as Full, Vowels or Bare. The Settings control and the bottom bar button SHALL be one setting: changing either updates the other, the saved value and all Arabic in the app.

#### Scenario: two controls, one mode
- **WHEN** a user sets Vowels in Settings, closes it and presses the button
- **THEN** the mode goes from vowels to bare, and Settings shows Bare when reopened
