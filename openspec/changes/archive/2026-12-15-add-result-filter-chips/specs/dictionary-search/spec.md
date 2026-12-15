# Spec Delta

## ADDED Requirements

### Requirement: Result filter chips

The results screen SHALL show a row of chips above the results: All, Words, Roots and Patterns, with the count of each group. All SHALL be selected by default. Picking a chip SHALL show only that group. A chip for a group with no results SHALL be disabled unless it is the selected one.

#### Scenario: chips on a results screen
- **WHEN** a search finds anything
- **THEN** the chips All, Words, Roots and Patterns are shown above the results, each with its count, and All is selected

#### Scenario: picking a group
- **WHEN** a user picks Roots
- **THEN** only the roots are listed and the words and patterns are not shown

#### Scenario: picking all again
- **WHEN** a user picks All after picking a group
- **THEN** the three groups are shown as before

#### Scenario: a group with nothing in it
- **WHEN** a search finds words but no roots
- **THEN** the Roots chip is disabled

#### Scenario: nothing found
- **WHEN** a search matches nothing
- **THEN** the no-matches message is shown and the chips are not

#### Scenario: loading and error
- **WHEN** the dictionary is still loading or has failed to load
- **THEN** the chips are not shown, and the skeleton or the retry message is shown as before

### Requirement: Filter in the url

The chosen filter SHALL live in the url next to the search text, so reloading or sharing the url shows the same filtered results, and the back button returns to the previous filter. Choosing a filter SHALL NOT change the search text. Changing the search text SHALL go back to All. An unknown filter in the url SHALL be treated as All.

#### Scenario: reload
- **WHEN** a user picks Words and reloads the page
- **THEN** the same query is in the pill and only the words are listed, with Words selected

#### Scenario: back button
- **WHEN** a user picks Words, then picks Roots, then goes back
- **THEN** only the words are listed again

#### Scenario: typing resets it
- **WHEN** a user has Words picked and types another letter
- **THEN** the results are for the new text and All is selected

#### Scenario: unknown filter
- **WHEN** a user opens a results url with a filter that is not one of the groups
- **THEN** all three groups are shown and All is selected

#### Scenario: selected group is empty
- **WHEN** a user opens a url with Roots picked and the search finds no roots
- **THEN** Roots is selected and shows its empty message

### Requirement: Show more

A picked group that has more results than are listed SHALL have a Show more button under it that lists 25 more each time it is pressed, until everything found is listed or the hard limit is reached. How far a list has been expanded SHALL NOT be kept in the url, and SHALL start again at 25 when the search text or the picked chip changes.

#### Scenario: showing more
- **WHEN** a user picks Words, which found 142, and presses Show more
- **THEN** 50 words are listed and the button is still there

#### Scenario: the last few
- **WHEN** 17 words are still unlisted and the user presses Show more
- **THEN** all are listed and the button is gone

#### Scenario: focus
- **WHEN** a user presses Show more with the keyboard
- **THEN** focus stays on the button and screen readers hear the new count

#### Scenario: the last page
- **WHEN** a user presses Show more and the button goes because everything is now listed
- **THEN** focus moves to the first new row, so it is not lost to the page

#### Scenario: starting again
- **WHEN** a user has shown more words and then types another letter, or picks Roots and then Words again
- **THEN** the list starts again at 25, or at 5 on the All view

#### Scenario: not in the url
- **WHEN** a user shows more words and reloads
- **THEN** the filter is kept and the list starts again at 25

#### Scenario: the hard limit
- **WHEN** a user shows more until 200 are listed and more were found
- **THEN** the button is replaced by a note to try a more specific search

### Requirement: Show more in the columns of All

On a wide screen, each group in the All view that has more results than are listed SHALL have its own Show more under its column, which lists 10 more of that group each time, up to the same hard limit, and leaves the other columns as they are. On a narrow screen the All view SHALL NOT have Show more.

#### Scenario: a wide screen
- **WHEN** a user is on All on a wide screen and a group has more results than are listed
- **THEN** that group's column has a Show more button, which lists 10 more of that group and leaves the other columns as they are

#### Scenario: a narrow screen
- **WHEN** a user is on All on a narrow screen
- **THEN** no group has a Show more button, and the chips are the way to see more

#### Scenario: announced
- **WHEN** a user presses Show more under one column
- **THEN** screen readers hear how many of that group are listed now

### Requirement: A cut list says so

When a picked group has more results than are listed, the app SHALL say how many are listed and how many there are, under the list. A group that is fully listed SHALL NOT show the line.

#### Scenario: a long list
- **WHEN** a user picks Words and the search found more words than the filtered cap
- **THEN** a line under the list says how many are listed and the full total, such as "Showing 25 of 142 words"

#### Scenario: a short list
- **WHEN** a user picks Roots and every root found is listed
- **THEN** no such line is shown

#### Scenario: a count that is a lower bound
- **WHEN** a one-letter query hit the read limit and the user picks Words
- **THEN** the line shows the total with a plus sign

### Requirement: Chips are accessible

The chips SHALL be named as a group for assistive technology, SHALL show which chip is selected without relying on colour alone, SHALL be at least 44px tall, and SHALL work from the keyboard. Picking a chip SHALL keep focus on it and SHALL tell screen readers what is now listed.

#### Scenario: keyboard
- **WHEN** a user moves to the chips with the keyboard and presses Enter or Space on Words
- **THEN** only the words are listed and focus is still on the Words chip

#### Scenario: announced
- **WHEN** a user picks Patterns
- **THEN** a screen reader hears that patterns are now listed, with their count

#### Scenario: narrow screen
- **WHEN** the screen is 320px wide
- **THEN** the chips fit in one row or scroll inside their own row, and the page does not scroll sideways

## MODIFIED Requirements

### Requirement: Result order and limit
Within words, exact matches SHALL come before words reached by taking attached particles or pronouns off the query, which SHALL come before matches on the start of a word, which SHALL come before other matches. A group SHALL show at most five results by default, with the total still counted, so a short query never fills the screen. While a group is picked with a filter chip, that group SHALL show 25 to start with and up to 200 in all, in the same order.

#### Scenario: exact before partial
- **WHEN** a query exactly matches one word and starts several others
- **THEN** the exact match is first

#### Scenario: attached before partial
- **WHEN** a query has an attached particle, and also starts some other words
- **THEN** the word found by taking the particle off is listed before the words the query only starts

#### Scenario: very short query
- **WHEN** a one-letter query matches thousands of words
- **THEN** only the capped number is listed and the page stays responsive

#### Scenario: default lists are short
- **WHEN** a query matches more than five words, roots and patterns
- **THEN** each group lists its first five, and its count shows the full total

#### Scenario: filtered list is longer
- **WHEN** a query matches more words than the usual cap and the user picks Words
- **THEN** more words are listed than before, still in the same order, up to the larger cap

#### Scenario: filtered list is still capped
- **WHEN** a one-letter query matches thousands of words and the user picks Words and shows more until the button goes
- **THEN** only the hard limit is listed and the page stays responsive

### Requirement: Results layout

On wide screens the results screen SHALL use the full width in two equal columns, with words on the left and roots above patterns on the right, and SHALL show the pinned wordmark above them, as the word screen does. On narrow screens the groups SHALL stack in one column. While a group is picked with a filter chip, only that group SHALL be shown, as one column that reads comfortably on any width. The page title SHALL name the query, or the screen when there is none.

#### Scenario: wide results
- **WHEN** results are shown on a wide screen
- **THEN** words are in the left column and roots, then patterns, are one under the other in the right column, across the full width, under the pinned wordmark

#### Scenario: narrow results
- **WHEN** results are shown on a narrow screen
- **THEN** the groups are stacked in one column

#### Scenario: page title
- **WHEN** results are shown for a query
- **THEN** the page title names the query

#### Scenario: filtered on a wide screen
- **WHEN** a user picks Words on a wide screen
- **THEN** the words are listed in one column, not in the left of two, under the pinned wordmark

### Requirement: Grouped results

Results SHALL be grouped as words, roots and patterns, each group with its own heading and count, and the total and the query SHALL be announced to assistive technology without taking space on screen. A root SHALL match on its letters for an Arabic query. A pattern SHALL match on its template, and when no pattern matches directly the patterns group SHALL show the patterns of the matched words, labelled as coming from these results.

#### Scenario: all three groups
- **WHEN** a query matches words, a root and patterns
- **THEN** each group is shown with its heading and count

#### Scenario: root by letters
- **WHEN** a user searches `كتب`
- **THEN** the root `ك ت ب` is in the roots group

#### Scenario: patterns from matched words
- **WHEN** no pattern matches the query but the matched words have patterns
- **THEN** the patterns group shows those patterns, labelled "in these results"

#### Scenario: a group with nothing in it
- **WHEN** a group has no results
- **THEN** on narrow screens the group is left out, and on wide screens it shows a muted empty state and keeps its place in its column
