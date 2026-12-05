# about-and-attributions Specification

## Purpose

defines the menu popover and the about and attributions modals, including how overlays open and close and how they move.

## Requirements

### Requirement: Menu popover

The menu button SHALL open a popover anchored above it, holding four rows in this order: "Settings", "About", "Support" and "Attributions & licence", each with a trailing chevron. The popover SHALL close on escape, on a tap outside it, and when a row is chosen, which opens its modal. Focus SHALL move into the popover when it opens and return to the menu button when it closes.

#### Scenario: opening
- **WHEN** a user activates the menu button
- **THEN** the popover opens above it with the four rows in order and focus moves inside

#### Scenario: choosing a row
- **WHEN** a user chooses any row
- **THEN** the popover closes and that row's modal opens

#### Scenario: dismissing
- **WHEN** a user presses escape or taps outside the popover
- **THEN** it closes and focus returns to the menu button

#### Scenario: theme control state
- **WHEN** the popover is open
- **THEN** it holds no theme control, which now lives in Settings

### Requirement: About modal

Choosing "About" SHALL open a modal with a one-paragraph description, a "Source" heading, "App version" and "Dictionary data" rows, "Source code" and "Releases" link buttons, and the copyright line. The modal SHALL have a title and a close button, and SHALL close on the close button, a scrim tap or escape.

#### Scenario: description wording
- **WHEN** the about modal opens
- **THEN** the description reads "rhizai is a root-first Arabic dictionary for learners. Look up a word and see the root it comes from and the pattern that shaped it."

#### Scenario: showing versions
- **WHEN** the about modal opens
- **THEN** "App version" shows the app version with a `v` prefix and "Dictionary data" shows the manifest's data version, both read at build time, not typed in

#### Scenario: link buttons
- **WHEN** the about modal opens
- **THEN** "Source code" links to `https://github.com/odysseusdev/rhizai` and "Releases" to `https://github.com/odysseusdev/rhizai/releases`, side by side, each opening in a new tab

#### Scenario: copyright wording
- **WHEN** the about modal opens
- **THEN** it shows "© " and the year the app was built, `odysseusdev` linked to `https://github.com/odysseusdev`, and the sentence that dictionary content is by Wiktionary contributors under CC BY-SA 4.0, kept next to the copyright

#### Scenario: closing
- **WHEN** a user closes the modal by any of the three ways
- **THEN** it closes and focus returns to the menu button

### Requirement: Attributions and licence modal

Choosing "Attributions & licence" SHALL open a modal, that credits English Wiktionary contributors under the CC BY-SA 4.0 licence (linked), credits extraction by Wiktextract via kaikki.org, and says pattern meanings and root summaries are written for the app. It SHALL close the same ways as the about modal. It SHALL NOT use the Wiktionary name or logo as branding.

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

### Requirement: Modal sizes

All modals SHALL share one set of type sizes from the app's own scale: a title, body text and small uppercase muted section headings, with the card no wider than about 400px and a close button with a 44px target.

#### Scenario: same sizes everywhere
- **WHEN** About, Attributions, Settings and Support are opened in turn
- **THEN** their titles, body text and section headings are the same size in each
