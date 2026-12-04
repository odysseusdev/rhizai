## MODIFIED Requirements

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
