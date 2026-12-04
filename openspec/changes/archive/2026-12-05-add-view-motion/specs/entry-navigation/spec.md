## ADDED Requirements

### Requirement: Swipe between views on narrow screens
On narrow screens a horizontal swipe on an entry SHALL move to the next or previous view in the strip order (word, root, pattern), skipping segments that do not apply. Swiping toward the leading side SHALL go forward and toward the trailing side SHALL go back, matching the slide. The strip and its arrow keys SHALL remain, and the swipe SHALL never be the only way to change view.

#### Scenario: swipe forward
- **WHEN** a user on the word view swipes toward the leading side
- **THEN** the root view opens

#### Scenario: swipe back
- **WHEN** a user on the root view swipes toward the trailing side
- **THEN** the word view opens

#### Scenario: no further view
- **WHEN** a user swipes forward on the last view or back on the first
- **THEN** nothing happens and the page does not bounce open a new view

#### Scenario: skips a missing segment
- **WHEN** a word has no pattern and the user swipes forward from the root view
- **THEN** nothing happens, since there is no later view

#### Scenario: keyboard and strip unchanged
- **WHEN** a user presses the arrow keys on the strip or chooses a segment
- **THEN** the view changes as before

#### Scenario: wide screens
- **WHEN** the screen is wide
- **THEN** swiping does nothing, since the tabs are beside the word

### Requirement: A swipe must be deliberate
A swipe SHALL need a clear sideways movement, more sideways than vertical and past a minimum distance, so scrolling and taps are not mistaken for it. It SHALL be ignored when it starts at the screen edge (so the phone's own back gesture works), on content that scrolls sideways, and in the search pill.

#### Scenario: scrolling is not a swipe
- **WHEN** a user scrolls the page mostly up or down
- **THEN** the view does not change

#### Scenario: edge swipe is left to the phone
- **WHEN** a swipe starts at the left or right edge of the screen
- **THEN** the app does not change view
