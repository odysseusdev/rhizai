# Spec Delta

## MODIFIED Requirements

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
- **WHEN** the screen is wide and the swipe is on the left pane, where the word is
- **THEN** swiping does nothing, since the word is the only entry there

## ADDED Requirements

### Requirement: Swipe between root and pattern on the split layout
On the two-pane layout, a horizontal swipe on the right pane SHALL move between its root and pattern tabs, in tab order, the same way choosing the tab does (the same slide and the same address). It SHALL only apply when both tabs apply, and it SHALL work for touch and pen only. The tabs and their arrow keys SHALL remain. The left pane SHALL NOT respond to swipes.

#### Scenario: swipe forward to pattern
- **WHEN** the root tab is open and a user swipes the right pane toward the leading side
- **THEN** the pattern tab opens and the left pane keeps its word

#### Scenario: swipe back to root
- **WHEN** the pattern tab is open and a user swipes the right pane toward the trailing side
- **THEN** the root tab opens

#### Scenario: no further tab
- **WHEN** a user swipes forward on the pattern tab or back on the root tab
- **THEN** nothing happens

#### Scenario: only one tab applies
- **WHEN** the word has a root but no pattern, or the other way round
- **THEN** swiping the right pane does nothing

#### Scenario: mouse drag
- **WHEN** a user drags with a mouse on the right pane
- **THEN** the tab does not change

#### Scenario: left pane
- **WHEN** a user swipes the left pane
- **THEN** nothing changes

#### Scenario: a deliberate swipe only
- **WHEN** a user scrolls the right pane mostly up or down, or starts a swipe at the screen edge
- **THEN** the tab does not change
