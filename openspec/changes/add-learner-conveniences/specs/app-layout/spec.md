# Spec Delta

## MODIFIED Requirements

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
