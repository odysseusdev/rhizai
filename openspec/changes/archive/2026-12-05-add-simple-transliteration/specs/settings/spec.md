# Spec Delta

## ADDED Requirements

### Requirement: Transliteration setting

The Reading section SHALL have a "Transliteration" control with two options labelled by their own examples, `kātib` for scholarly and `kaatib` for simple, showing the current style, below the other reading controls. Choosing an option SHALL apply it app-wide at once and keep it per device. The preview SHALL show its transliteration in the chosen style.

#### Scenario: choosing simple
- **WHEN** a user picks `kaatib`
- **THEN** transliteration across the app and in the preview is simple straight away, and still simple after a reload

#### Scenario: current choice
- **WHEN** the dialog opens with simple saved
- **THEN** `kaatib` is the pressed option

#### Scenario: preview
- **WHEN** the style is simple and the reading mode is full
- **THEN** the preview shows `al-3arabii`
