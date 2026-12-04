# Spec Delta

## MODIFIED Requirements

### Requirement: Feedback
After a copy the app SHALL confirm it with a short message in a floating chip that rises from behind the search pill, without moving the page content, and that a screen reader announces politely. The copy button SHALL show a done icon while the confirmation shows. If the copy fails (the clipboard is blocked or unavailable) the chip SHALL say so and say what to do instead, and the app SHALL NOT throw or show a raw error. With reduced motion the chip SHALL fade in and out and not move.

#### Scenario: success
- **WHEN** a copy succeeds
- **THEN** the button shows a done icon, the chip says "Copied" and a screen reader hears it, then both go back after a couple of seconds

#### Scenario: no layout shift
- **WHEN** the chip appears or goes
- **THEN** nothing on the page moves

#### Scenario: repeated presses
- **WHEN** the user presses the button again before the chip has gone
- **THEN** the chip stays and its time restarts, and the word is copied again

#### Scenario: failure
- **WHEN** the browser refuses the clipboard write
- **THEN** the chip says the copy did not work and that the word can be selected and copied by hand, stays about six seconds, and the page is otherwise unchanged

#### Scenario: moving to another entry
- **WHEN** the user opens another entry while the chip is showing
- **THEN** the chip is gone and does not carry over

#### Scenario: reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** the chip appears and goes without sliding
