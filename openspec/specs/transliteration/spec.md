# transliteration Specification

## Purpose

defines the two ways the app writes transliteration, scholarly and simple, and where the chosen one applies.

## Requirements

### Requirement: Transliteration styles

The app SHALL have two transliteration styles: scholarly, as the dictionary data holds it, and simple, written with ordinary keyboard characters. Scholarly SHALL be the default. The chosen style SHALL apply to every transliteration the app shows from its data, and to nothing else.

#### Scenario: scholarly
- **WHEN** the style is scholarly
- **THEN** a word is shown as the data holds it, such as `kitāb`

#### Scenario: simple
- **WHEN** the style is simple
- **THEN** the same word is shown as `kitaab`

#### Scenario: prose is left alone
- **WHEN** a meaning or etymology written by Wiktionary contains a transliteration in brackets
- **THEN** it is shown as written, whatever the style

### Requirement: Simple mapping

In the simple style, long vowels SHALL be doubled (`ā ī ū ō ē` as `aa ii uu oo ee`), the glottal stop (`ʔ ʾ ’`) SHALL be `2` and ayn (`ʕ ʿ ‘`) `3`, stress accents SHALL be dropped, the hard letters SHALL be capitals (`ṣ ḍ ṭ` as `S D T`, `ẓ` as `DH`, `ḥ` as `H`) and the soft digraphs lowercase (`ṯ ḏ š ḵ ḡ ž` as `th dh sh kh gh zh`). Other characters SHALL be unchanged, and a capital in the source SHALL stay a capital.

#### Scenario: long vowels and hamza
- **WHEN** `kātib` and `ʔana` are shown in simple
- **THEN** they read `kaatib` and `2ana`

#### Scenario: hard and soft letters
- **WHEN** `ṭabīb`, `ḥabībī` and `šams` are shown in simple
- **THEN** they read `Tabiib`, `Habiibii` and `shams`

#### Scenario: capitals in names
- **WHEN** a name's transliteration starts with `Ḏ`
- **THEN** it starts with `Dh`

#### Scenario: nothing left unmapped
- **WHEN** every transliteration and root in the dictionary is shown in simple
- **THEN** none contains a letter outside plain ASCII

### Requirement: Where it applies

The chosen style SHALL apply to the transliteration under the heading of a word, root and pattern, in result rows, in the root and pattern word lists, and in the root letters shown for a root. The reading mode SHALL still decide whether transliteration shows at all.

#### Scenario: reading mode
- **WHEN** the reading mode is vowels or bare and the style is simple
- **THEN** no transliteration is shown

#### Scenario: root letters
- **WHEN** a root is shown in simple
- **THEN** its letters use the simple spelling, such as `H-m-d`

### Requirement: Style persistence

The style SHALL persist per device, and SHALL fall back to scholarly when storage is unavailable or holds an unknown value.

#### Scenario: reload
- **WHEN** a user chooses simple and reloads
- **THEN** it is still simple

#### Scenario: unknown stored value
- **WHEN** storage holds a value that is not a style
- **THEN** the style is scholarly and no error is shown

### Requirement: Screen readers

In the simple style, the visible transliteration SHALL be hidden from screen readers, and the scholarly text SHALL be offered to them in its place, so digits such as `2` and `3` are never read out. In the scholarly style nothing is hidden.

#### Scenario: simple style
- **WHEN** a screen reader reaches a word's transliteration in the simple style
- **THEN** it reads the scholarly form, such as `kitāb`, and skips `kitaab`

#### Scenario: scholarly style
- **WHEN** the style is scholarly
- **THEN** the transliteration is read as shown
