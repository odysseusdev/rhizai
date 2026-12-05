# settings Specification

## Purpose

defines the Settings dialog: where the theme and reading mode are chosen, the live preview of how Arabic is shown, and how settings are kept.

## Requirements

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

### Requirement: Transliteration setting

The Reading section SHALL have a "Transliteration" control with two options labelled by their own examples, `kātib` for scholarly and `kaatib` for simple, showing the current style, below the other reading controls. Choosing an option SHALL apply it app-wide at once and keep it per device. The preview SHALL show its transliteration in the chosen style.

#### Scenario: choosing simple
- **WHEN** a user picks `kaatib`
- **THEN** transliteration across the app and in the preview is simple straight away, and still simple after a reload

#### Scenario: current choice
- **WHEN** the dialog opens with simple saved
- **THEN** `kaatib` is the pressed option

#### Scenario: preview
- **WHEN** the style is simple and the reading mode is full
- **THEN** the preview shows `al-3arabii`
