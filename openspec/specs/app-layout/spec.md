# app-layout Specification

## Purpose

defines the app's screen structure: the landing screen, the narrow and wide frames, the bottom bar, empty panes, the not found page, the data version check and the keyboard and screen reader structure.

## Requirements

### Requirement: Landing screen

The app SHALL open on a landing screen showing the name, tagline, a one-line description and a search pill, centred horizontally and vertically as one group. It SHALL NOT show the reading-mode or menu buttons. The search pill SHALL have a fixed width that fits its placeholder, not full width, and carry no shadow. Typing in the pill SHALL start a search and move to the results screen.

#### Scenario: opening the app
- **WHEN** a user opens the root url
- **THEN** they see the landing group centred, with a search pill and no reading-mode or menu button

#### Scenario: typing arabic or english in the pill
- **WHEN** a user types in the landing search pill
- **THEN** the text follows its own direction and the results screen opens with the text kept in the pill

#### Scenario: placeholder at the narrowest width
- **WHEN** the viewport is 320px wide
- **THEN** the whole placeholder is readable and is not clipped

### Requirement: Narrow frame

Below the wide breakpoint the app frame SHALL be a single full-height scrolling column. The wordmark SHALL sit at the top of the scrolling content and scroll away with it. The bottom bar SHALL float over content, and the content SHALL have enough bottom padding for its last item to scroll clear of the bar.

#### Scenario: scrolling the narrow frame
- **WHEN** a user scrolls the frame on a narrow screen
- **THEN** the wordmark scrolls away and the bottom bar stays in place

#### Scenario: reaching the end of content
- **WHEN** a user scrolls to the end of the content
- **THEN** the last item sits fully above the bottom bar

#### Scenario: narrowest supported screen
- **WHEN** the viewport is 320px wide
- **THEN** there is no sideways scroll

### Requirement: Wide frame

At or above the wide breakpoint the app frame SHALL pin the wordmark across the full width, with equal space above and below it. Below it SHALL be two equal panes that scroll independently, with a divider spanning their full height. The bottom bar SHALL be a centred group floating over both panes. The layout SHALL be chosen by available width, not by device detection.

#### Scenario: resizing across the breakpoint
- **WHEN** the window is widened past the breakpoint
- **THEN** the frame switches from one column to two panes with a pinned wordmark

#### Scenario: independent scrolling
- **WHEN** a user scrolls one pane
- **THEN** the other pane and the wordmark do not move

### Requirement: Bottom bar

Outside the landing screen the app SHALL show a bottom bar with a reading-mode button on the leading side, a search pill in the centre and a menu button on the trailing side. The bar SHALL float over a bottom fade that runs from transparent to the page background and does not take pointer input.

#### Scenario: bar controls
- **WHEN** the frame is shown
- **THEN** the reading-mode button, search pill and menu button are visible, each at least 44px tall and wide where it is a button

#### Scenario: clear button
- **WHEN** the search pill has text
- **THEN** a clear button is visible, and activating it empties the pill and keeps focus in it

#### Scenario: no text
- **WHEN** the search pill is empty
- **THEN** no clear button is shown

### Requirement: Empty panes

Until an entry is loaded, the frame SHALL show an empty state in its content area (both panes on wide), saying there is nothing to show yet ("Nothing here yet" with a hint to search, and "No root or pattern yet" in the second pane). The sample word under the first empty state SHALL be بَحْث (transliteration baḥth), the Arabic for "search", and SHALL follow the reading mode like all other Arabic.

#### Scenario: frame with no entry
- **WHEN** the frame is shown with no entry
- **THEN** each pane shows an empty state and none is blank

#### Scenario: sample word
- **WHEN** the frame is shown with no entry in full mode
- **THEN** the sample shows بَحْث with the transliteration baḥth

#### Scenario: sample follows the reading mode
- **WHEN** the mode is vowels or bare
- **THEN** the transliteration is hidden, and in bare mode the Arabic shows without harakat

### Requirement: Not found

The app SHALL show a not-found screen inside the frame for any url it has no screen for, with a link back to the landing screen. the copy is "Page not found", "There's nothing at this address." and "Back to the start".

#### Scenario: unknown url
- **WHEN** a user opens a url the app does not recognise
- **THEN** they see a not-found message inside the frame and a link to landing

#### Scenario: following the link back
- **WHEN** a user activates the link on the not-found screen
- **THEN** the landing screen is shown

### Requirement: Data version check

On start the app SHALL compare the dataset manifest's schema version with the one it understands. If they differ, it SHALL show a full-screen error saying the dictionary data is not one this version of the app can read and to reload or update, and it SHALL NOT show the frame or landing. the screen reads "This version of rhizai can't read the dictionary data", tells the user to reload and then update the app if that fails, and has a "Reload" button.

#### Scenario: matching schema version
- **WHEN** the manifest schema version equals the app's
- **THEN** the app opens normally

#### Scenario: mismatched schema version
- **WHEN** the manifest schema version differs from the app's
- **THEN** a full-screen error is shown with what happened and what to do, and no raw error or stack trace

### Requirement: Keyboard and screen reader structure

Every screen SHALL have one main landmark and a page title, and focus order SHALL follow visual order.

#### Scenario: tabbing through the frame
- **WHEN** a user tabs through the frame
- **THEN** focus moves in visual order and is always visible
