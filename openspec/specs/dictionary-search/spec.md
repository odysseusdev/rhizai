# dictionary-search Specification

## Purpose

defines how a typed query is matched against the dictionary, how results are grouped and ordered, and how the search text is kept in the url.

## Requirements

### Requirement: Live results

The app SHALL show results as the user types, without a submit step, once the user pauses for a moment (about 200 ms) so the list does not jump on every key. An empty query SHALL show no results, and SHALL apply at once.

#### Scenario: typing
- **WHEN** a user types or deletes a character
- **THEN** the results update to match the new text

#### Scenario: a pause in typing
- **WHEN** a user types several characters quickly
- **THEN** the results update once after they pause, not on each character, and the text in the pill is never delayed

#### Scenario: clearing the query
- **WHEN** a user empties the pill
- **THEN** the results are removed and the empty main pane is shown

### Requirement: Arabic matching

For an Arabic query the app SHALL ignore harakat and fold letter variants using the dictionary's normalisation, and SHALL match both lemma headwords and inflected forms. An inflected form SHALL resolve to its base word, and a spelling that fits several words SHALL show every candidate. Typing a leading part of a word SHALL match words that start with it.

#### Scenario: inflected form
- **WHEN** a user searches `كاتبون`
- **THEN** the word `كَاتِب` is a result

#### Scenario: ambiguous spelling
- **WHEN** a user searches `كتب`
- **THEN** both `كَتَبَ` and `كُتُب` are results

#### Scenario: harakat typed
- **WHEN** a user searches `كَاتِب` with harakat
- **THEN** the results are the same as for `كاتب`

#### Scenario: start of a word
- **WHEN** a user has typed only the first letters of a word
- **THEN** words beginning with those letters are results

### Requirement: English matching

For a query in Latin letters the app SHALL match the English glosses and the transliteration, ignoring case and accents on transliteration (`katib` finds `kātib`). When the query has several words, a result SHALL match all of them. Roots SHALL also match on their core-idea gloss.

#### Scenario: gloss word
- **WHEN** a user searches `writer`
- **THEN** words whose gloss contains `writer` are results

#### Scenario: transliteration without accents
- **WHEN** a user searches `katib`
- **THEN** the word with transliteration `kātib` is a result

#### Scenario: several words
- **WHEN** a user searches `to write`
- **THEN** only results matching both `to` and `write` are shown

#### Scenario: root by gloss
- **WHEN** a user searches `writing` and a root has the core idea `writing`
- **THEN** that root is a result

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

### Requirement: Result rows

Each result row SHALL show the English meaning, a subtitle (transliteration and type for words, the root in Latin letters for roots, an example word that uses it for patterns) and the Arabic on the trailing side, at least 64px tall. A word reached through an inflected form SHALL say which form it is.

#### Scenario: word row
- **WHEN** a word result is shown
- **THEN** it has its first gloss, its transliteration and part of speech, and its Arabic

#### Scenario: row for an inflected form
- **WHEN** a result was matched through an inflected form with a known label
- **THEN** the subtitle says what the form is, such as "plural"

### Requirement: Search text in the url

The search text SHALL live in the url, so reloading or sharing the url shows the same results, and the back button returns to the previous query. Typing SHALL update the url in place without adding a history entry for every keystroke. The pill SHALL show one shared draft of the text, held above the screens, so no letter is lost while the landing pill is replaced by the results pill, and the draft SHALL follow the url only when it changes from outside, such as the back button.

#### Scenario: reload
- **WHEN** a user reloads the page on a results url
- **THEN** the same query is in the pill and the same results are shown

#### Scenario: back button
- **WHEN** a user opens a result and then goes back
- **THEN** the results for their query are shown again

#### Scenario: no letters lost on the first search
- **WHEN** a user types quickly on the landing screen and the results screen opens
- **THEN** every letter typed is in the pill and the caret is at the end

#### Scenario: one keystroke at a time
- **WHEN** a user types five characters
- **THEN** going back once leaves the results screen, not the previous character

### Requirement: No matches

When a query matches nothing, the results area SHALL say so, repeat the query, and suggest what to try next. It SHALL NOT be blank.

#### Scenario: nothing found
- **WHEN** a user searches a string no word, root or pattern matches
- **THEN** a message names the query and suggests checking the spelling or trying a single word

### Requirement: First search from landing

When a user types in the landing pill, the app SHALL move to the results screen with the text and focus kept in the pill, which is then the bottom-bar pill.

#### Scenario: typing on landing
- **WHEN** a user types the first character in the landing pill
- **THEN** the results screen shows with the bottom bar, and the character and focus are still in the pill

#### Scenario: keyboard stays open
- **WHEN** the same happens on a phone with the on-screen keyboard open
- **THEN** the keyboard stays open and the results sit above the bar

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

### Requirement: Word rows show the meaning that matched
For an English search, a word's row SHALL show the first meaning that holds every word typed, so the reader can see why the word matched. When no single meaning fits, or the search is Arabic, the row SHALL show the word's first plain meaning. A note that only points at another word or form, such as "verbal noun of ...", is not a plain meaning and SHALL NOT be shown in a row unless the word has nothing else.

#### Scenario: a later meaning matched
- **WHEN** a user searches `book` and a word's first meaning is "verbal noun of ..." with "book" as a later meaning
- **THEN** its row shows "book"

### Requirement: Enter opens an exact match
Pressing Enter in the search box SHALL open the best word that is exactly what was typed: its spelling, an inflected form, or its whole meaning or transliteration. When there is no exact word, Enter SHALL leave the results as they are.

#### Scenario: an exact word
- **WHEN** a user types `writer` and presses Enter
- **THEN** the word for "writer" opens

#### Scenario: only the start of a word
- **WHEN** a user types `writ` and presses Enter
- **THEN** the results stay on screen

### Requirement: Attached particles and pronouns
When an Arabic query is not the spelling or an inflected form of any word, the app SHALL also try it with attached particles taken off the front (و ف, then ب ك ل, then ال, ل with ال as لل, and س) and attached pronouns taken off the back (ي ني نا ك كما كم كن ه ها هما هم هن), alone or together. A word SHALL be a result when what is left is exactly its spelling or one of its inflected forms. A word found this way SHALL NOT count as the exact match and SHALL NOT be opened on its own.

#### Scenario: prefix
- **WHEN** a user searches `بالكتاب`
- **THEN** the word `كِتَاب` is a result

#### Scenario: conjunction and article
- **WHEN** a user searches `والكتاب`
- **THEN** the word `كِتَاب` is a result

#### Scenario: pronoun
- **WHEN** a user searches `كتابها`
- **THEN** the word `كِتَاب` is a result

#### Scenario: both ends
- **WHEN** a user searches `وكتابهم`
- **THEN** the word `كِتَاب` is a result

#### Scenario: not a word
- **WHEN** a user searches letters whose stem is not in the dictionary, with or without particles
- **THEN** no word is added, and the no-matches message is shown if nothing else matched

#### Scenario: never the exact match
- **WHEN** a query is found only by taking a particle off
- **THEN** the results are a list and no entry opens on its own

#### Scenario: partial words
- **WHEN** a user has typed part of a word after a particle
- **THEN** no word is found by taking the particle off, since the stem has to match exactly

#### Scenario: harakat typed
- **WHEN** a user searches `بِالكِتَابِ` with harakat
- **THEN** the results are the same as for `بالكتاب`

### Requirement: Direct matches are not taken apart
A query that is a word's spelling or an inflected form SHALL NOT have particles or pronouns taken off, so words that start with a particle letter keep their own meaning.

#### Scenario: a word that starts with a particle letter
- **WHEN** a user searches `كتاب`
- **THEN** only the word and its forms are results, and `تَاب` is not added because the query starts with ك

### Requirement: Letters a pronoun hides
When a pronoun is taken off the back, the app SHALL also try the stem with a ت put back as ة, a ا put back as ى, and, for a stem ending in و, without it, so that `كتابتها`, `مستشفاه` and `أبوه` reach `كِتَابَة`, `مُسْتَشْفَى` and `أَب`.

#### Scenario: hidden ة
- **WHEN** a user searches `كتابتها`
- **THEN** the word `كِتَابَة` is a result

#### Scenario: hidden ى
- **WHEN** a user searches a word ending in ى with a pronoun, such as `مستشفاه`
- **THEN** the word ending in ى is a result

#### Scenario: the five nouns
- **WHEN** a user searches `أبوه`
- **THEN** the word `أَب` is a result

### Requirement: Attached words must fit what was attached
A word SHALL be reached by taking particles or pronouns off a query only when its kind of word fits what was attached. The article and the prepositions ب ك ل SHALL only go before nouns, adjectives, names, numbers, adverbs, pronouns and determiners, ل SHALL also go before a verb, and س SHALL only go before a verb. A pronoun SHALL only end a noun, adjective, name, number, verb, preposition, adverb, particle or conjunction.

#### Scenario: a verb after a preposition
- **WHEN** a user searches `كتابها`
- **THEN** the verb `تَابَ` is not a result, since the preposition ك does not go before a verb

#### Scenario: the article before a preposition
- **WHEN** a user searches `بالله`
- **THEN** the name `اللَّٰه` is the result, and `لِـ` is not, since the article does not go before a preposition

### Requirement: Affixes are never stems
Parts of words and things that are not words (prefixes, suffixes, letters, symbols and the article itself) SHALL never be the stem of a word reached by taking particles or pronouns off a query.

#### Scenario: affixes are not stems
- **WHEN** a user searches a word with a pronoun attached
- **THEN** a suffix such as `ـِيَّة` is never listed

### Requirement: The article is taken off first
When a query can be read both with the article taken off and with it left on the stem, the reading that takes it off SHALL be listed first.

#### Scenario: the book before the name
- **WHEN** a user searches `بالكتاب`
- **THEN** `كِتَاب` (book) is listed before `اَلْكِتَاب` (the Quran), which is reached with the article left on its stem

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
