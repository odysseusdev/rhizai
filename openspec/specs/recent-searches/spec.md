# recent-searches Specification

## Purpose

remembers what a learner searched for on this device so a repeat lookup is one tap, and lets them clear that list at any time.

## Requirements

### Requirement: What is remembered
When a search leads to an opened word, root or pattern, the search text SHALL be added to the front of a list of recent searches kept on the device. The list SHALL hold at most 8 entries. Searching the same text again (ignoring case, harakat and surrounding spaces) SHALL move it to the front and not repeat it. Empty or whitespace-only text SHALL never be added. Opening an entry with no search text SHALL add nothing.

#### Scenario: a search is kept
- **WHEN** a user searches كتب, opens a result, and returns to the landing screen
- **THEN** كتب is first in the recent searches

#### Scenario: repeated text
- **WHEN** a user searches the same text again
- **THEN** it moves to the front and appears once

#### Scenario: more than eight
- **WHEN** a ninth different search is added
- **THEN** the oldest one drops off

#### Scenario: typing without opening
- **WHEN** a user types a search and leaves without opening a result
- **THEN** nothing is added

#### Scenario: reloading an entry
- **WHEN** an entry opened from a search is reloaded or reached with the back button
- **THEN** its search text moves to the front and the list has no duplicate

### Requirement: Long searches are not kept
Text longer than 100 characters SHALL NOT be added, since it is a pasted passage and not a lookup, and would fill a row.

#### Scenario: too long
- **WHEN** an entry is opened from a search that is longer than 100 characters
- **THEN** that search is not added

#### Scenario: at the limit
- **WHEN** an entry is opened from a search of exactly 100 characters
- **THEN** that search is added

### Requirement: Showing the list
The list SHALL show on the landing screen under the search pill, and on the search screen when the search text is empty. It SHALL have a heading, one real button per search with the text in the right face (Arabic through the Arabic display piece, other text as typed), and a button to clear the list. It SHALL be left out when it is empty on the landing screen. The search screen SHALL show its existing empty state when the list is empty. It SHALL NOT show while there is search text.

#### Scenario: landing with history
- **WHEN** there are recent searches and the user opens the landing screen
- **THEN** the list shows under the pill, newest first

#### Scenario: landing without history
- **WHEN** there are none
- **THEN** the landing screen looks as it does today

#### Scenario: empty search screen
- **WHEN** the user is on the search screen with an empty pill
- **THEN** the recent searches show if there are any, and the existing empty state shows if there are none

#### Scenario: Arabic follows the reading mode
- **WHEN** the reading mode is bare
- **THEN** Arabic entries in the list show without harakat

#### Scenario: typing hides the list
- **WHEN** the user starts typing in the pill
- **THEN** the list is gone and the results take over

### Requirement: Using and clearing the list
Pressing a recent search SHALL run that search: the pill shows the text and the results show. Pressing the clear button SHALL empty the list and the stored copy. On wide screens focus SHALL move to the search pill, since the button it was on is gone. On narrow screens focus SHALL NOT move to the pill, so a phone's keyboard does not open over a screen the person only wanted to tidy. Clearing SHALL not need a confirm step and SHALL announce that the list was cleared.

#### Scenario: run a recent search
- **WHEN** a user presses a recent search
- **THEN** the results screen opens for that text and the pill shows it

#### Scenario: clear
- **WHEN** a user presses the clear button
- **THEN** the list is empty, a polite status says it was cleared, and the list stays gone after a reload

#### Scenario: after clearing, focus on wide
- **WHEN** the list has just been cleared on a wide screen
- **THEN** focus moves to the search pill, not to a removed button

#### Scenario: after clearing, no keyboard on narrow
- **WHEN** the list has just been cleared on a narrow screen
- **THEN** the search pill does not take focus

#### Scenario: announced every time
- **WHEN** the list is cleared, searched again and cleared a second time
- **THEN** a polite message says it was cleared both times

### Requirement: Storage safety
The stored list SHALL be checked when read. Anything that is not a list of text, or has more than 8 entries, SHALL be treated as no list (or trimmed), and SHALL never break the app. If local storage is blocked, the list SHALL work for the session only. Stored text SHALL only ever be rendered as text.

#### Scenario: corrupt storage
- **WHEN** the stored value is not valid
- **THEN** the list is empty and the app loads normally

#### Scenario: storage blocked
- **WHEN** local storage is unavailable
- **THEN** searches are remembered until the page is closed and nothing throws
