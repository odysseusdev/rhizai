# view-motion Specification

## Purpose

defines the motion in the app: the slide between views, the landing to results transition, and how results change on screen, and how all of it falls back.

## Requirements

### Requirement: Slide between views
Switching between the word, root and pattern views SHALL slide the content sideways in the direction of travel, taking about 280 ms with an ease-out curve. Moving to a view later in the strip order (word, root, pattern) SHALL slide it in from the trailing side, and moving to an earlier one from the leading side. On wide screens the same slide SHALL apply to the root and pattern tab pane only, and the word pane on the left SHALL stay still.

#### Scenario: forward on narrow
- **WHEN** a user on the word view chooses the root view
- **THEN** the root view slides in from the trailing side while the word view slides out

#### Scenario: back on narrow
- **WHEN** a user on the pattern view chooses the word view
- **THEN** the word view slides in from the leading side

#### Scenario: tabs on wide
- **WHEN** a user on wide chooses the pattern tab
- **THEN** only the right pane slides and the word on the left does not move

#### Scenario: slide is never the only signal
- **WHEN** a view changes
- **THEN** the selected segment, the address and the heading change with it, whether or not the slide plays

### Requirement: Landing to results transition
Typing the first character on the landing screen SHALL move the centred search pill to its place in the bottom bar, taking about 300 to 350 ms, while the landing text fades out and the reading-mode and menu buttons fade and scale in. The pill SHALL keep its text, caret and focus throughout, and SHALL gain its floating shadow as it arrives.

#### Scenario: first search
- **WHEN** a user types a letter on the landing screen
- **THEN** the pill moves to the bottom bar, the landing text fades and the two round buttons appear, and typing carries on without a missed letter

#### Scenario: nothing blocks typing
- **WHEN** a user keeps typing while the transition plays
- **THEN** every letter lands in the pill

### Requirement: Results change smoothly
When the results change, the new list SHALL replace the old with a short fade (no longer than 150 ms) that never shows a blank frame. While the dictionary files load, the results area SHALL show a skeleton shaped like grouped result rows and not only the text "Loading…", and the loading message SHALL stay available to screen readers.

#### Scenario: results update
- **WHEN** the results change after a typing pause
- **THEN** the new list fades in over the old one's place without a blank frame

#### Scenario: loading
- **WHEN** a user searches before the dictionary has loaded
- **THEN** a skeleton of result rows shows and a screen reader hears that the dictionary is loading

#### Scenario: load failure
- **WHEN** the dictionary fails to load
- **THEN** the existing error message and "Try again" button show in place of the skeleton

### Requirement: Clickable chips respond to the pointer
A chip that is a link, such as the root and pattern chips on the word view, SHALL change opacity slightly while the pointer is over it and while it is pressed, taking no longer than 150 ms, so it reads as clickable. The response SHALL only apply where the device can hover, and SHALL NOT replace the visible keyboard focus ring.

#### Scenario: hover
- **WHEN** a pointer moves over the root chip
- **THEN** the chip becomes slightly more transparent and returns when the pointer leaves

#### Scenario: touch
- **WHEN** a user taps a chip on a device that cannot hover
- **THEN** no hover state sticks after the tap

#### Scenario: keyboard focus
- **WHEN** a chip has keyboard focus
- **THEN** the focus ring shows as before

### Requirement: Reduced motion and unsupported browsers
Every motion in this capability SHALL be switched off when the user asks for reduced motion, and the change SHALL happen instantly with no loss of function. The same SHALL apply in a browser that cannot animate view changes. No motion SHALL block input or delay the content appearing by more than its own duration.

#### Scenario: reduced motion
- **WHEN** a user has asked for reduced motion and switches views
- **THEN** the new view appears at once with no slide

#### Scenario: browser without view transitions
- **WHEN** the browser cannot animate view changes
- **THEN** navigation works as it does today, instantly

#### Scenario: interrupted
- **WHEN** a user navigates again while a transition is playing
- **THEN** the transition ends and the latest view shows
