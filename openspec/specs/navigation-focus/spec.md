# navigation-focus Specification

## Purpose

defines where scroll and keyboard focus go when a screen opens, so keyboard and screen reader users always know where they are, and how going back restores the place they were.

## Requirements

### Requirement: Focus and scroll on opening an entry
Opening a word, root or pattern from anywhere in the app SHALL scroll the entry to the top and move focus to its main heading, so a screen reader announces the new entry. The heading SHALL be focusable without joining the tab order, and moving focus SHALL not scroll the page a second time. Switching views with the strip or the wide tabs SHALL do the same for the pane that changed.

#### Scenario: open a result
- **WHEN** a user opens a result from the list
- **THEN** the entry is at the top and its heading has focus

#### Scenario: switch views
- **WHEN** a user chooses the root view from the strip
- **THEN** the root view is at the top and its heading has focus

#### Scenario: page title
- **WHEN** an entry opens
- **THEN** the page title names the entry, as it does today

#### Scenario: not found
- **WHEN** the address names no entry
- **THEN** the not-found message heading has focus

#### Scenario: typing is not interrupted
- **WHEN** a user is typing in the search pill and the results change
- **THEN** focus stays in the pill

### Requirement: Going back restores the place
Going back to the results SHALL show the list at the scroll position it had when the user left, and a reload SHALL start at the top. Going back from an entry to an earlier entry SHALL also restore its scroll position.

#### Scenario: back to results
- **WHEN** a user scrolls down the results, opens a word, and goes back
- **THEN** the results are at the same scroll position and the opened row can be found where it was

#### Scenario: reload
- **WHEN** a user reloads a results or entry address
- **THEN** the page starts at the top

#### Scenario: results not ready yet
- **WHEN** the user goes back and the results are still loading
- **THEN** the position is restored once the rows have rendered, and the page does not jump while it loads

### Requirement: Tab strips stay in view
While an entry scrolls, the view strip on narrow screens and the root and pattern tabs on wide screens SHALL stay at the top of what is scrolling, on an opaque background so the content passes under them. The wordmark SHALL keep scrolling away on narrow screens. A heading that takes focus SHALL never sit under a stuck strip.

#### Scenario: narrow
- **WHEN** a user scrolls down a long root on a narrow screen
- **THEN** the strip stays at the top and choosing a segment opens that view without scrolling back up

#### Scenario: wide
- **WHEN** a user scrolls the right pane on a wide screen
- **THEN** the root and pattern tabs stay at the top of the pane

#### Scenario: wordmark
- **WHEN** a user scrolls an entry on a narrow screen
- **THEN** the wordmark scrolls away with the content

#### Scenario: nothing shows through
- **WHEN** content scrolls under a stuck strip
- **THEN** the strip has a solid background and the content is not visible through it
