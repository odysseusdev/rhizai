# Spec Delta

## MODIFIED Requirements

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
