# Spec Delta

## ADDED Requirements

### Requirement: Arabic font setting

The Reading section SHALL have an "Arabic font" control with Noto and Amiri, showing the current choice, below Reading mode. Choosing an option SHALL change the face of all arabic in the app at once, and keep it per device. Noto SHALL be the default. English text SHALL NOT change.

#### Scenario: choosing amiri
- **WHEN** a user picks Amiri
- **THEN** arabic across the app and in the preview is drawn in Amiri straight away, and it is still Amiri after a reload

#### Scenario: default
- **WHEN** nothing valid is saved, or storage is unavailable
- **THEN** arabic is drawn in Noto and the app shows no error

### Requirement: Arabic text size setting

The Reading section SHALL have an "Arabic text size" control with Standard, Large and Larger, showing the current choice, below Arabic font. Choosing an option SHALL scale arabic in the app by one factor at once (1, 1.15 and 1.3), and keep it per device. The search field and the reading-mode button's glyph SHALL keep their size. English text SHALL NOT change, and layouts SHALL grow and wrap rather than clip. Standard SHALL be the default.

#### Scenario: choosing larger
- **WHEN** a user picks Larger
- **THEN** arabic across the app and in the preview is larger straight away, english is the same size, and it is still Larger after a reload

#### Scenario: fixed-size containers
- **WHEN** Larger is chosen
- **THEN** the search field's text and the reading-mode button's glyph are the same size as at Standard

#### Scenario: no clipping
- **WHEN** Larger is chosen on a screen 320px wide
- **THEN** no text is cut off and the page does not scroll sideways

#### Scenario: saved choice at load
- **WHEN** a user with Amiri and Larger saved reloads the page
- **THEN** the first paint already uses both
