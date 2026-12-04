# keyboard-shortcuts Specification

## Purpose

gives keyboard users on wide screens a fast way to reach and leave the search pill, without the shortcuts ever getting in the way of typing or assistive technology.

## Requirements

### Requirement: Focus search
On wide screens, pressing Ctrl+K on Windows and Linux or Cmd+K on Mac SHALL move focus to the search pill with the caret at the end of any text, from anywhere outside an open modal or popover, including from another field. The browser's own binding for the key SHALL NOT run when focus moves. No single-character key (such as `/`) SHALL be a shortcut, so every printable key can still be typed anywhere.

#### Scenario: from the page
- **WHEN** focus is on the page on a wide screen and the user presses Cmd+K (or Ctrl+K)
- **THEN** the search pill has focus and the browser's own binding for that key does not run

#### Scenario: from another field
- **WHEN** focus is in another text field and the user presses Cmd+K
- **THEN** the search pill has focus

#### Scenario: slash is just a character
- **WHEN** focus is on the page on a wide screen and the user presses `/`
- **THEN** nothing happens

#### Scenario: modal or menu open
- **WHEN** the about dialog or the menu is open and the user presses Cmd+K
- **THEN** nothing happens

#### Scenario: composing text
- **WHEN** an input method is composing text and the user presses Cmd+K
- **THEN** nothing happens

#### Scenario: narrow screens
- **WHEN** the screen is narrow and the user presses Cmd+K
- **THEN** nothing happens and the browser's own binding runs

#### Scenario: landing screen
- **WHEN** the user is on the landing screen on a wide screen and presses Cmd+K
- **THEN** the landing pill has focus

### Requirement: Escape in the pill
On wide screens, pressing Escape in the search pill SHALL clear its text and move focus out of the pill, to the page. Escape SHALL do nothing special while an input method is composing.

#### Scenario: clear and leave
- **WHEN** the pill has text and focus and the user presses Escape
- **THEN** the text is cleared, the address updates to match, and the pill no longer has focus

#### Scenario: empty pill
- **WHEN** the pill is empty and has focus and the user presses Escape
- **THEN** the pill no longer has focus

### Requirement: Exposed to assistive technology
The search pill SHALL expose its shortcut with `aria-keyshortcuts` on wide screens.

#### Scenario: attribute present
- **WHEN** the screen is wide
- **THEN** the pill's input lists Control+K and Meta+K as its shortcuts
