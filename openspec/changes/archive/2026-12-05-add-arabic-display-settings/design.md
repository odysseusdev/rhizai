# Design

## Context

all arabic in the app is drawn through `<Arabic>` (`arabic.tsx`), which sets the tailwind text size for four places (hero, row, ui, inline) and reads the reading mode. the face is the `--font-arabic` role in `index.css`. the search field uses a second face, "Noto Naskh Arabic Field" (the same file at `size-adjust: 110%`) so typed arabic reaches the 22px floor while english in the same field stays at text-xl. the reading-mode button draws its glyph with css in `font-arabic`. theme is applied before first paint by a small script in `index.html`, with its key and values checked by a test. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- one setting each for face and size, applied app-wide from one place, with nothing per component.
- no flash of the default on load, the same as the theme.

**Non-Goals:**
- changing how `<Arabic>` is used anywhere. every call site keeps working untouched.

## Decisions

1. **State is two small values on the root element.** a provider holds the font and size, persists them through `safe-storage.ts`, and sets `data-arabic-font` and `data-arabic-size` on `<html>`. css does the rest, so there is no per-component prop and no rerender of the app on change. alternative: context read by `<Arabic>`, rejected because the search field and the button glyph sit outside it and would each need wiring.
2. **The face is a css custom property swap.** `--font-arabic` and `--font-field` are redefined under `html[data-arabic-font="amiri"]`. the field face gets an Amiri twin with its own `size-adjust`. alternative: a second utility class, rejected for the same reason as 1.
3. **The scale is one custom property.** `html[data-arabic-size]` sets `--arabic-scale` to 1, 1.15 or 1.3, and the four arabic sizes become small utilities in `index.css` that compute their font size from tailwind's own size variable times `--arabic-scale`, with line height from the same variable. the scale is never below 1, so the floors in `theme-and-typography` hold at every setting. the search field and the reading-mode button's glyph are left out of the scale on purpose: they sit in fixed-size containers, so they take the chosen face at their own fixed size (the field's Amiri twin keeps the same `size-adjust` goal as in decision 4) and ignore `--arabic-scale`.
4. **Amiri is drawn at 90% and given a taller line.** measured from the font files, Amiri's tall letters (lam 0.751 em against 0.671, kaf 0.791 against 0.671) and large marks (up to 1.15 em above the baseline and 0.63 below, against 0.95 and 0.21) make it look about a tenth bigger than Noto at the same size, and its marks overran the line and crowded the lines around it (seen on a phone). so its two weights are declared by the app with a 90% `size-adjust` (the marks are still larger than Noto's at 90%), and the four arabic sizes take a 1.8 line height under Amiri, but only for text that shows marks (`<Arabic>` adds a class when what it shows has any), so the bare reading mode keeps the default tight line and leaves no gaps. the search field's Amiri twin is 100%, which is Noto's 110% lift taken from Amiri's own size. the files still come from `@fontsource/amiri`, which is kept as a dependency for them.
5. **Before-paint script, extended.** the existing inline script also reads both keys and sets the two attributes, with unknown values ignored. a test checks the script's keys and values against `src/app/state/arabic-display.ts`, as it does for the theme.
6. **Settings rows reuse `SegmentedControl`.** two more rows below Reading mode, in the handoff's order (font, then size). the Transliteration row arrives with its own change. the option labels are "Noto" and "Amiri", and "Standard", "Large" and "Larger".
7. **Amiri imports like Noto.** `@fontsource/amiri/arabic-400.css` and `arabic-700.css` in `fonts.css`, arabic subset only, with the fonts test's import count and the no third-party url rule updated. alternative: lazy-loading on first choice, which Jimmy declined to keep it the same as Noto.

## Risks / Trade-offs

- [Amiri adds bundle weight on every load] → arabic subset only, and the faces load with `font-display: swap` so text never waits. the added size is checked in the app build output and reported in the pr.
- [larger arabic breaks a layout] → the two fixed-size containers (search field, mode button) are out of the scale, rows already wrap, and an e2e at 320px with Larger and Amiri checks for sideways scroll and clipped text. any component that clips is fixed in this change.
- [90% and a 1.8 line are measured guesses] → the preview shows both faces at the same setting, and the phone check in the follow-up confirms by eye. both numbers are one line each in `index.css`.
- [the before-paint script and the provider drift apart] → one shared constants file, and a test that reads the script and compares.
