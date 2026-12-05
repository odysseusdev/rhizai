# Spec Delta

## Purpose
defines the Settings dialog: where the theme and reading mode are chosen, the live preview of how Arabic is shown, and how settings are kept.

## ADDED Requirements

### Requirement: Settings dialog

Choosing "Settings" in the menu SHALL open a modal titled "Settings" with an Appearance section and a Reading section, a close button, and the note "Settings are saved on this device." It SHALL close on the close button, a scrim tap or escape, and focus SHALL return to the menu button. A dialog taller than the screen SHALL scroll inside its card.

#### Scenario: opening
- **WHEN** a user chooses Settings in the menu
- **THEN** the popover closes, the dialog opens with focus inside, and it shows Appearance, Reading and the saved-on-device note

#### Scenario: closing
- **WHEN** a user closes it by the button, a scrim tap or escape
- **THEN** it closes and focus returns to the menu button

#### Scenario: short screen
- **WHEN** the screen is shorter than the dialog
- **THEN** the card stays inside the screen and its content scrolls

### Requirement: Theme setting

The Appearance section SHALL have a "Theme" control with Light, Dark and System, showing the current choice. Choosing an option SHALL apply it app-wide at once and keep it per device. Choosing the selected option again SHALL keep it selected.

#### Scenario: choosing dark
- **WHEN** a user picks Dark
- **THEN** the whole app is dark straight away and still dark after a reload

#### Scenario: current choice
- **WHEN** the dialog opens with System saved
- **THEN** System is the selected option

### Requirement: Reading mode setting

The Reading section SHALL have a "Reading mode" control with Full, Vowels and Bare, showing the current mode. It SHALL be the same setting as the bottom bar's reading-mode button, so changing either updates the other and the whole app.

#### Scenario: from settings to the button
- **WHEN** a user picks Bare in Settings
- **THEN** the bottom bar button's name becomes "Reading mode: Bare" and Arabic in the app loses its harakat

#### Scenario: from the button to settings
- **WHEN** a user cycles the button to Vowels and opens Settings
- **THEN** Vowels is the selected option

### Requirement: Reading preview

The Reading section SHALL show a preview card with the label "Preview", the sample `كَاتِب`, its transliteration `kātib` and its meaning "writer, author". The preview SHALL follow every reading setting live, drawn with the same components as the rest of the app.

#### Scenario: full
- **WHEN** the mode is Full
- **THEN** the preview shows harakat and the transliteration

#### Scenario: vowels
- **WHEN** the mode is Vowels
- **THEN** the preview shows harakat and no transliteration

#### Scenario: bare
- **WHEN** the mode is Bare
- **THEN** the preview shows the sample without harakat and no transliteration

### Requirement: Setting controls

Each setting SHALL be a label above a full-width segmented control with segments at least 44px tall, operable by keyboard and exposed to screen readers as a named group with the selected option pressed.

#### Scenario: keyboard
- **WHEN** a user tabs to a control and uses the arrow keys and space or enter
- **THEN** the option changes and the change is announced as the pressed option
