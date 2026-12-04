# Proposal

## Why

the app looks best as the warm paper theme, and on a phone set to dark it opened dark with no choice made. light should be the starting point. dark and system stay one tap away in the menu.

## What Changes

- with nothing saved, the app opens in the light theme, whatever the operating system asks for.
- the menu still offers light, dark and system. a saved choice is kept as before, and system still follows the operating system.
- the browser's theme colour (the phone's status bar and the installed app's frame) follows the theme the app is showing, not the operating system, so a light page never sits under a dark status bar.
- when storage is unavailable or holds an unknown value, the fallback is light instead of system.

non-goals:
- no change to the dark theme, the menu, or how a saved choice is stored (same key and values).

UX states and accessibility: unchanged. the no-flash script in `index.html` keeps the first paint right, now with light as the default.

people who never picked a theme and use a dark phone will see light after this ships. anyone who picked system or dark keeps it.

## Capabilities

### New Capabilities

### Modified Capabilities
- `theme-and-typography`: the "Theme modes" requirement defaults to light, and the browser theme colour follows the shown theme.

## Impact

- `src/app/state/theme.ts` (default), `theme-provider.tsx` (theme colour), `index.html` (no-flash script and theme-colour meta), the theme tests (unit and e2e).
- the installed app's manifest colours stay as they are (light), since a manifest cannot change per user.
