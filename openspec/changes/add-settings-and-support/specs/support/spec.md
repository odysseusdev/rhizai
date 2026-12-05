# Spec Delta

## Purpose
defines the Support dialog: asking for a donation to Wikimedia first, and offering support for the app itself as a clearly second choice.

## ADDED Requirements

### Requirement: Support dialog

Choosing "Support" in the menu SHALL open a modal titled "Support rhizai" with a close button that closes the same three ways as every other modal, with focus returning to the menu button.

#### Scenario: opening and closing
- **WHEN** a user chooses Support, then closes it
- **THEN** it opens with focus inside, and focus returns to the menu button on close

### Requirement: Wikimedia first

The dialog SHALL open with a tinted card saying "Every definition here was written by volunteer Wiktionary editors. If rhizai helps you, the best thanks is a donation to Wikimedia, the non-profit that runs Wiktionary." and one full-width filled button, "Donate to Wikimedia", linking to `https://donate.wikimedia.org/`. It SHALL be the only filled button in the dialog.

#### Scenario: donate link
- **WHEN** the dialog opens
- **THEN** the filled button links to `https://donate.wikimedia.org/` and is the only filled button

### Requirement: Supporting the app

Below the card the dialog SHALL say "Want to support rhizai itself?" and show two equal-width outlined buttons: "GitHub Sponsors" linking to `https://github.com/sponsors/odysseusdev?frequency=one-time` and "Ko-fi" linking to `https://ko-fi.com/odysseusdev#linkModal`.

#### Scenario: sponsor links
- **WHEN** the dialog opens
- **THEN** both outlined buttons are shown side by side with those addresses

### Requirement: External links

Every link in the dialog SHALL open in a new tab without giving the page access to the opener, and SHALL tell screen readers it opens in a new tab.

#### Scenario: opening
- **WHEN** a user activates any of the three links
- **THEN** it opens in a new tab and the app stays as it was
