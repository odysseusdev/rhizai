# 💬 rhizai dialogs handoff: about, support, settings

> design intent for three dialogs opened from the app menu. it uses the app's existing tokens, type and behaviours (the app itself is the reference, see `AGENTS.md` for the voice).

## 📌 how to read this

- **values are guides only.** font sizes, spacing, radii and widths describe the intent in the mockups. use the ui library's default utilities, scales and components (dialog, button, toggle group, separator) wherever they fit, rather than matching arbitrary numbers.
- **icons:** use the app's installed icon library. the icon names below describe intent (e.g. "code", "tag", "heart"); pick the closest equivalent. brand marks (github, ko-fi) may use brand icons if the library or a brand-icon set provides them, following each brand's usage guidelines.
- **tokens** referenced here (`muted-foreground`, `primary`, `secondary`, `border`, etc.) are the shadcn-style tokens already defined in `src/app/styles/`.
- where this doc and a screenshot disagree, the doc wins.

## 🖼️ screen references

the screenshots sit next to this file in `docs/design/`:

| file | shows |
|---|---|
| `menu-open.png` | menu popover open over the word view |
| `settings-dialog-1.png`, `settings-dialog-2.png` | settings dialog, top and scrolled to the bottom |
| `about-dialog.png` | about dialog |
| `support-dialog.png` | support dialog |
| `attributions-dialog.png` | attributions and licence dialog (content unchanged, sizing differs from the app today) |

## ☰ menu

the menu button (trailing side of the bottom bar) opens a popover anchored above it. a plain list, in this order:

1. **settings**
2. **about**
3. **support**
4. **attributions & licence**

each item is a full-width row with a trailing chevron and opens its dialog, closing the popover. tap outside to dismiss.

## 🪟 shared dialog behaviour

- centred card over a dimmed scrim, max width ~400px, comfortable padding (~22px).
- header row: title (semibold, ~18px) and a close icon button (44px target).
- dismiss via the close button, scrim tap or escape. focus moves into the dialog on open and returns to the menu button on close.
- if content is taller than the viewport, the dialog body scrolls inside the card; the card never exceeds the screen.
- section headings are small uppercase labels in `muted-foreground` with letter spacing (the "SOURCE", "SUPPORT", "APPEARANCE", "READING" style). sections are separated by a hairline `border` divider.
- on narrow screens these stay centred modals for now. a full-screen settings page on narrow was considered and parked; revisit if settings grows.

## ℹ️ about dialog

title: **About**

1. **description:** one short paragraph. "rhizai is a root-first Arabic dictionary for learners. Look up a word and see the root it comes from and the pattern that shaped it."
2. **divider, then "SOURCE" heading.**
3. **versions:** two label/value rows, labels in `muted-foreground`, values right-aligned with tabular numerals:
   - **App version:** `v` prefix + semver, e.g. `v0.1.0`
   - **Dictionary data:** extract date as `yyyy.mm.dd`, e.g. `2026.12.01`
   - both values come from the build/data at runtime, not hard-coded.
4. **link buttons:** two equal-width outlined buttons side by side, icon + label:
   - **Source code** (code icon) → `https://github.com/odysseusdev/rhizai`
   - **Releases** (tag icon) → `https://github.com/odysseusdev/rhizai/releases`
5. **copyright footer:** small `muted-foreground` text: "© 2026 odysseusdev. Dictionary content by Wiktionary contributors, CC BY-SA 4.0." with `odysseusdev` linking to `https://github.com/odysseusdev`. keep the wiktionary sentence next to the copyright so it's clear the copyright covers the app, not the dictionary content. the year should come from the build/current year.

## 💛 support dialog

title: **Support rhizai** (alternatives considered: "Support", "Give back")

the intent: **encourage donations to wikimedia first**, and offer supporting the app itself as a clearly secondary option.

1. **wikimedia card** (primary ask): a tinted `secondary` panel containing:
   - copy: "Every definition here was written by volunteer Wiktionary editors. If rhizai helps you, the best thanks is a donation to Wikimedia, the non-profit that runs Wiktionary."
   - a **filled primary button**, full width: heart icon + **Donate to Wikimedia** → `https://donate.wikimedia.org/` (the generic url localises country and currency automatically).
   - this is the only filled button in the dialog, so it reads as the main action.
2. **support rhizai itself** (secondary ask):
   - `muted-foreground` line: "Want to support rhizai itself?"
   - two equal-width **outlined** buttons side by side, matching the about dialog's link buttons:
     - **GitHub Sponsors** (heart or sponsor icon) → `https://github.com/sponsors/odysseusdev?frequency=one-time`
     - **Ko-fi** (coffee/cup icon) → `https://ko-fi.com/odysseusdev#linkModal`
- all links open externally (new tab / system browser).

## ⚙️ settings dialog

title: **Settings**

> **note:** this dialog outlines settings that may not exist in the first build (e.g. arabic font, text size, transliteration style). build the ones that exist; add the rest as they're implemented. **the reading preview applies regardless**: whichever reading settings exist should drive it.

### layout

1. **"APPEARANCE" heading**
   - **Theme:** segmented control (toggle group), **Light / Dark / System**. system follows the OS.
2. **divider, "READING" heading**
3. **reading preview** (see below)
4. one row per reading setting, each a label above a full-width segmented control:
   - **Reading mode:** Full / Vowels / Bare
   - **Arabic font:** Noto / Amiri
   - **Arabic text size:** Standard / Large / Larger
   - **Transliteration:** `kātib` / `kaatib` (the option labels are themselves examples of each style)
5. **footer note** in `muted-foreground`: "Settings are saved on this device."

segments use the library's toggle group / tabs-list styling (muted track, selected segment raised). segment hit targets ≥44px tall.

### reading preview

a small card at the top of the reading section showing a sample entry, so every reading setting is judged on real text instead of each control carrying its own preview.

- centred stack: tiny "PREVIEW" label, the arabic sample (`كَاتِب`), its transliteration, and the english meaning ("writer, author").
- card background is the page `background` with a `border`, so it reads as "what the page will look like" rather than another control.
- updates **live** as any reading setting changes:
  - **reading mode:** full shows harakat + transliteration; vowels shows harakat, hides transliteration; bare strips harakat and hides transliteration.
  - **arabic font:** swaps the arabic font family.
  - **arabic text size:** scales the arabic sample.
  - **transliteration style:** switches the romanisation scheme.

### behaviour of each setting

- **theme:** applies immediately app-wide.
- **reading mode:** same state as the reading-mode button in the bottom bar; changing either updates both. cycles full → vowels → bare from the button. harakat-off-with-transliteration is intentionally not offered (transliteration gives the vowels away).
- **arabic font:** sets one app-wide arabic font variable. default **Noto Naskh Arabic** (clearest dots and harakat for learners); **Amiri** is the calligraphic alternative. only arabic text changes; english ui text is unaffected.
- **arabic text size:** scales arabic text only, app-wide, via one scale factor (indicative: standard 1×, large 1.15×, larger 1.3×). english stays as is. layouts must tolerate the larger sizes (rows grow and wrap rather than clip).
- **transliteration style:**
  - **scholarly** (`kātib`): macrons for long vowels, `ʿ` for ع, as wiktionary provides.
  - **simple** (`kaatib`): doubled vowels instead of macrons. the full simple scheme (e.g. ع as `3`, ح as `7` in chat style, or `'`/`h`) is still to be decided; implement it as a mapping over wiktionary's romanisation.
- **persistence:** all settings persist per device (e.g. local storage), read defensively with fallbacks to the defaults (system theme, full reading mode, noto, standard size, scholarly transliteration).

### possible later settings (not designed)

- dialects shown (msa only / + egyptian / + levantine)
- search history toggle + clear history
- offline dictionary (storage size, data version, update)
- level (which word-view sections start expanded)

if the dialog grows past these, revisit the full-screen settings page on narrow screens.
