# about-and-attributions Specification

## Purpose

defines the menu popover and the about and attributions modals, including how overlays open and close and how they move.

## Requirements

### Requirement: Menu popover

The menu button SHALL open a popover anchored above it, holding a theme control (light, dark, system), a divider, "About" and "Attributions & licence". The popover SHALL close on escape, on a tap outside it, and when an item that opens a modal is chosen. Focus SHALL move into the popover when it opens and return to the menu button when it closes.

#### Scenario: opening
- **WHEN** a user activates the menu button
- **THEN** the popover opens above it and focus moves inside

#### Scenario: dismissing
- **WHEN** a user presses escape or taps outside the popover
- **THEN** it closes and focus returns to the menu button

#### Scenario: theme control state
- **WHEN** the popover is open
- **THEN** the current theme option is exposed as pressed (`aria-pressed`)

### Requirement: About modal

Choosing "About" SHALL open a modal with a one-paragraph description, the app version, the dictionary data version from the manifest, `© 2026 odysseusdev` linked to github, and the sentence that dictionary content is by Wiktionary contributors under CC BY-SA 4.0. The modal SHALL have a title and a close button, and SHALL close on the close button, a scrim tap or escape.

#### Scenario: description wording
- **WHEN** the about modal opens
- **THEN** the description reads "rhizai is a root-first Arabic dictionary for learners. Look up a word and see the root it comes from and the pattern that shaped it.", as in the mockup

#### Scenario: showing versions
- **WHEN** the about modal opens
- **THEN** it shows the app version and the data version from the manifest (for example `2026.10.30`)

#### Scenario: copyright wording
- **WHEN** the about modal opens
- **THEN** the sentence crediting Wiktionary contributors sits next to the app copyright line

#### Scenario: closing
- **WHEN** a user closes the modal by any of the three ways
- **THEN** it closes and focus returns to the menu button

### Requirement: Attributions and licence modal

Choosing "Attributions & licence" SHALL open a modal, worded as in the mockup (`docs/design/cover-attributions.png`), that credits English Wiktionary contributors under the CC BY-SA 4.0 licence (linked), credits extraction by Wiktextract via kaikki.org, and says pattern meanings and root summaries are written for the app. It SHALL close the same ways as the about modal. It SHALL NOT use the Wiktionary name or logo as branding.

#### Scenario: content
- **WHEN** the attributions modal opens
- **THEN** it shows the licence link, the extraction credit and the note about written meanings

#### Scenario: modal focus
- **WHEN** a modal is open
- **THEN** focus stays inside it, content behind it cannot be reached by keyboard, and the scrim dims the page

### Requirement: Overlay motion

Popovers and modals SHALL appear with a short fade and slight scale or rise, and the scrim SHALL fade, unless reduced motion is preferred, in which case they appear instantly.

#### Scenario: reduced motion
- **WHEN** reduced motion is preferred and a modal opens
- **THEN** it appears with no animation
