# entry-navigation Specification

## Purpose

defines the addresses of words, roots and patterns, how a user moves between them on narrow and wide screens, and what happens when an address is wrong.

## Requirements

### Requirement: Entry addresses

Every word, root and pattern SHALL have its own address that opens it directly, works after a reload and can be shared. The address SHALL be part of the page's history, so back and forward move between entries.

#### Scenario: opening an address
- **WHEN** a user opens the address of a word
- **THEN** that word is shown in the frame

#### Scenario: moving between entries
- **WHEN** a user opens a word, then its root, then goes back
- **THEN** the word is shown again

#### Scenario: page title
- **WHEN** an entry is shown
- **THEN** the page title names the entry

### Requirement: Entry that does not exist

An address for a word, root or pattern that is not in the dictionary SHALL show a message inside the frame saying it could not be found, with a link back to the start. It SHALL NOT be blank and SHALL NOT crash.

#### Scenario: unknown id
- **WHEN** a user opens an address with an id the data does not have
- **THEN** a not-found message with a link back to the start is shown inside the frame

#### Scenario: id that is not a number
- **WHEN** the id in the address is not a valid id
- **THEN** the same message is shown

### Requirement: View strip on narrow screens

On narrow screens an entry SHALL show a strip at the top with word, root and pattern segments, each with its English label over its Arabic. Only the segments that apply to the entry SHALL be shown, and when only one applies the strip SHALL be left out, since it would only repeat the view under it. The current segment SHALL be marked as selected for assistive technology, and choosing a segment SHALL open that view.

#### Scenario: word with root and pattern
- **WHEN** a word with both is opened on a narrow screen
- **THEN** the strip has word, root and pattern segments with the word selected

#### Scenario: word with no pattern
- **WHEN** a word has no pattern
- **THEN** the strip has no pattern segment

#### Scenario: choosing a segment
- **WHEN** a user chooses the root segment
- **THEN** the root view opens and the root segment is selected

### Requirement: Root and pattern tabs on wide screens

On wide screens the left pane SHALL show the word and the right pane SHALL show tabs for root and pattern, with only the tabs that apply, and no tab strip when only one applies, since a lone tab would repeat the view under it. Choosing a word in the right pane SHALL load it in the left pane and keep the same tab open. The right pane SHALL show the empty state when the entry has neither.

#### Scenario: word opened on wide
- **WHEN** a word is opened on a wide screen
- **THEN** the word is on the left and the root tab is open on the right

#### Scenario: picking a word from the root list
- **WHEN** a user picks a word in the right pane's root list
- **THEN** that word loads on the left and the root tab stays open with that word highlighted

#### Scenario: word with neither root nor pattern
- **WHEN** a word has no root and no pattern
- **THEN** the right pane shows its empty state

### Requirement: Opening a result

Choosing a word result SHALL open its word view. On narrow screens, choosing a root or pattern result SHALL open that root or pattern view. On wide screens it SHALL load the root's base word (its simplest verb, meaning the one with the fewest letters, otherwise its first listed word) or the pattern's first example on the left, and open the matching tab on the right.

#### Scenario: word result
- **WHEN** a user chooses a word result
- **THEN** the word view opens

#### Scenario: root result on narrow
- **WHEN** a user chooses a root result on a narrow screen
- **THEN** the root view opens

#### Scenario: root result on wide
- **WHEN** a user chooses a root result on a wide screen
- **THEN** the root's base word is on the left and the root tab is open on the right

### Requirement: Resizing with an entry open

Resizing across the wide breakpoint with an entry open SHALL keep the same entry on screen in the layout that fits, without losing the search text or reloading the data.

#### Scenario: widening
- **WHEN** a user widens the window while a root view is open
- **THEN** the root tab opens on the right with its base word on the left

#### Scenario: narrowing
- **WHEN** a user narrows the window while a word and its root tab are open
- **THEN** the word view is shown with its view strip

### Requirement: Entry state in the address

The address of an entry MAY carry the search text, the word the user came from, and on wide screens the open tab. These SHALL only change what is highlighted, which word is on the left and which tab is open. A word that does not belong to the root or pattern in the address SHALL be ignored.

#### Scenario: word from another root
- **WHEN** a root's address names a word that is not one of its members
- **THEN** the word is ignored and the root opens on its base word on wide screens

#### Scenario: tab that does not apply
- **WHEN** a word's address asks for a tab the word has no content for
- **THEN** the tab that does apply opens instead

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

### Requirement: A swipe must be deliberate
A swipe SHALL need a clear sideways movement, more sideways than vertical and past a minimum distance, so scrolling and taps are not mistaken for it. It SHALL be ignored when it starts at the screen edge (so the phone's own back gesture works), on content that scrolls sideways, and in the search pill.

#### Scenario: scrolling is not a swipe
- **WHEN** a user scrolls the page mostly up or down
- **THEN** the view does not change

#### Scenario: edge swipe is left to the phone
- **WHEN** a swipe starts at the left or right edge of the screen
- **THEN** the app does not change view

### Requirement: Following a word named in text
Following a link to a word named in another word's text SHALL open that word the same way choosing it in a result list does, with no search text carried over, and its heading SHALL take focus. On wide screens the word SHALL load in the left pane. Following a link to search results SHALL show the results for that text, with the text in the search pill.

#### Scenario: narrow
- **WHEN** a user on a narrow screen follows a word named in a note
- **THEN** that word's view opens and its heading has focus

#### Scenario: wide
- **WHEN** a user on a wide screen follows a word named in the left pane
- **THEN** that word replaces the one in the left pane and its root and pattern load on the right

#### Scenario: search results
- **WHEN** a user follows a link whose text matches several words
- **THEN** the results for that text are shown and the pill holds the text

#### Scenario: no search carried over
- **WHEN** a word is opened this way
- **THEN** no "You searched" callout is shown, and nothing is added to the recent searches
