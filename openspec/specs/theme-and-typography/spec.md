# theme-and-typography Specification

## Purpose

defines the light and dark themes, semantic colour roles, font roles, the arabic size floor and reduced motion handling.

## Requirements

### Requirement: Theme modes
The app SHALL offer light, dark and system themes, chosen in Settings, and SHALL start in light. System SHALL follow the operating system setting and update when it changes. The chosen mode SHALL persist per device, and fall back to light when nothing is saved, storage is unavailable or it holds an unknown value. The browser's theme colour SHALL match the theme the app is showing.

#### Scenario: first visit
- **WHEN** a user opens the app with nothing saved, on a device set to dark
- **THEN** the app is in the light theme

#### Scenario: choosing dark
- **WHEN** a user picks dark in Settings
- **THEN** the whole app switches to the dark theme and it is still dark after a reload

#### Scenario: choosing system
- **WHEN** a user picks system in Settings
- **THEN** the app follows the operating system setting, and it is still system after a reload

#### Scenario: system changes while open
- **WHEN** the mode is system and the operating system switches between light and dark
- **THEN** the app follows without a reload

#### Scenario: storage unavailable
- **WHEN** local storage cannot be read or written
- **THEN** the app still works, in the light theme, and shows no error

#### Scenario: no flash of the wrong theme
- **WHEN** a user with dark saved reloads the page
- **THEN** the first paint is already dark

#### Scenario: theme colour
- **WHEN** the app shows the dark theme on a device set to light, or the light theme on a device set to dark
- **THEN** the browser's theme colour matches the app's theme, not the device's

### Requirement: Semantic colour roles

All colour SHALL come from semantic roles: background, foreground, card, popover, primary, secondary, muted, accent, border, input and ring, each with a foreground pair where it carries text, plus custom `root` and `pattern` pairs. Light and dark SHALL each define every role. `accent` SHALL stay a subtle hover and selected background, and root blue and pattern amber SHALL only be used through the `root` and `pattern` roles.

#### Scenario: every role in both themes
- **WHEN** either theme is active
- **THEN** every role resolves to a value

#### Scenario: contrast
- **WHEN** any foreground role is shown on its paired surface in either theme
- **THEN** the contrast meets wcag 2.2 aa (4.5:1 for normal text, 3:1 for large text and interface parts)

### Requirement: Font roles

The app SHALL use a display face for the wordmark only (always lowercase `rhizai`), a sans face for all english text, and a naskh face for all arabic text, which is Noto Naskh Arabic unless the user chose Amiri in Settings. Fonts SHALL be served by the app itself, and text SHALL stay readable in a fallback face while they load.

#### Scenario: arabic text
- **WHEN** arabic text is shown
- **THEN** it uses the chosen arabic face (Noto by default) and carries `lang="ar"` and `dir="rtl"`

#### Scenario: font fails to load
- **WHEN** a font file fails to load
- **THEN** text is shown in a fallback face and layout still works

### Requirement: Arabic size floor

Standalone arabic SHALL never have a CSS font size below 22px and inline arabic inside english text SHALL never have one below 19px, at every arabic text size setting and in either arabic face. A larger setting SHALL only scale arabic up. The floor applies before any font's own size adjustment (such as Amiri's 90%), so a face may draw its glyphs slightly smaller than the floor.

#### Scenario: small screen
- **WHEN** the viewport is 320px wide
- **THEN** standalone arabic is still at least 22px and inline arabic at least 19px

#### Scenario: amiri at standard
- **WHEN** Amiri is chosen with Standard size
- **THEN** standalone arabic still has a CSS font size of at least 22px and inline arabic at least 19px

### Requirement: Reduced motion

All motion SHALL switch to instant when the user prefers reduced motion.

#### Scenario: reduced motion on
- **WHEN** the operating system asks for reduced motion
- **THEN** popovers, modals and any other transitions happen without animation
