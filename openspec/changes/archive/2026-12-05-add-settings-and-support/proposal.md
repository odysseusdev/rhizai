# Proposal

## Why

the menu has grown past what a popover holds well. theme sits in it as a control, and the design review (`docs/design/dialogs-handoff.md`) settles a menu of four plain rows that open dialogs: Settings, About, Support, Attributions & licence. Settings gives theme and reading mode one home and leaves room for the font, size and transliteration settings that follow as their own changes. Support puts a donation to Wikimedia first, since every definition was written by its editors, with the app itself as a clear second ask.

## What Changes

- the menu popover becomes four plain rows, each with a trailing chevron: Settings, About, Support, Attributions & licence. the theme control leaves it.
- new **Settings** dialog with an Appearance section (theme: Light, Dark, System), a Reading section (a live preview card and the reading mode: Full, Vowels, Bare) and the note "Settings are saved on this device." the reading mode here and the bottom bar button are one setting, so changing either updates both.
- new **Support** dialog: a Wikimedia card with one filled button ("Donate to Wikimedia"), then "Want to support rhizai itself?" with two outlined buttons, "Sponsor" (GitHub Sponsors) and "Ko-fi". all links open in a new tab.
- **About** gets the design's layout: "App version" with a `v` prefix, "Dictionary data" from the manifest, a "Source" heading, "Source code" and "Releases" link buttons, and a copyright year that follows the build instead of a hard-coded 2026.
- every dialog takes the design's type sizes (smaller title and body than today), so About, Attributions, Settings and Support match. no raw values: the shared dialog component's own scale carries it.
- attributions content is unchanged.

non-goals:
- no Arabic font, text size or transliteration style settings. those are the next two changes (`add-arabic-display-settings`, `add-simple-transliteration`) and Settings is built so they slot in as more rows and drive the same preview.
- no full-screen settings page on narrow screens: dialogs stay centred modals.
- no new packages. icons are lucide (code, tag, heart, coffee, chevron).
- no change to the reading modes themselves, or to how the bottom bar button looks.

UX states and accessibility: dialogs keep the existing focus rules (focus in on open, back to the menu button on close, escape, scrim tap and close button). a dialog taller than the screen scrolls inside the card. segmented controls have 44px targets. nothing here loads async, so no new loading or error states; the data date and versions come from build output.

## Capabilities

### New Capabilities
- `settings`: the Settings dialog, its theme and reading mode controls, the live preview and the saved-on-device note.
- `support`: the Support dialog and its donation and sponsor links.

### Modified Capabilities
- `about-and-attributions`: the menu popover becomes four rows, the About modal gets its new layout, and all modals share one set of sizes.
- `theme-and-typography`: the theme is chosen in Settings, not the menu.
- `reading-mode`: the mode can also be set from Settings, as one shared setting with the button.

## Impact

- `src/app/components/menu-popover.tsx`, `bottom-bar.tsx` (dialog wiring), `about-dialog.tsx`, `attributions-dialog.tsx`, new `settings-dialog.tsx`, `support-dialog.tsx`, `reading-preview.tsx`, `src/app/components/ui/dialog.tsx` (sizes, with a comment at the top).
- tests: `menu-and-dialogs.test.tsx` updated, new tests for the dialogs, e2e for the menu and dialogs (phone and wide, axe in both themes).
- no data or pipeline change, no new dependencies. adds two public links to the app (GitHub Sponsors and Ko-fi accounts, both live).
