# Spec Delta

## MODIFIED Requirements

### Requirement: Font roles

The app SHALL use a display face for the wordmark only (always lowercase `rhizai`), a sans face for all english text, and a naskh face for all arabic text, which is Noto Naskh Arabic unless the user chose Amiri in Settings. Fonts SHALL be served by the app itself, and text SHALL stay readable in a fallback face while they load.

#### Scenario: arabic text
- **WHEN** arabic text is shown
- **THEN** it uses the chosen arabic face (Noto by default) and carries `lang="ar"` and `dir="rtl"`

#### Scenario: font fails to load
- **WHEN** a font file fails to load
- **THEN** text is shown in a fallback face and layout still works

### Requirement: Arabic size floor

Standalone arabic SHALL never render below 22px and inline arabic inside english text SHALL never render below 19px, at every arabic text size setting and in either arabic face. A larger setting SHALL only scale arabic up.

#### Scenario: small screen
- **WHEN** the viewport is 320px wide
- **THEN** standalone arabic is still at least 22px and inline arabic at least 19px

#### Scenario: amiri at standard
- **WHEN** Amiri is chosen with Standard size
- **THEN** standalone arabic still measures at least 22px and inline arabic at least 19px
