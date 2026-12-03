# 🌱 rhizai design handoff

> design intent for rhizai, a root-first arabic dictionary for learners. this doc covers look, feel, layout, responsiveness and interaction behaviour. it does **not** define the architecture.

## 📌 how to read this

- **all values are indicative.** px sizes, spacing, durations and hex codes describe the intent seen in the mockups. where a framework, component library or design system has sensible defaults (spacing scale, type scale, radii, easing curves, breakpoints), prefer those over matching an arbitrary number here. matching the *feel* matters more than matching the pixel.
- **token names matter more than token values.** keep the semantic roles (e.g. `pattern`, `root`, `muted`) even if the exact colours shift.
- **technical notes are context, not requirements.** the "technical context" section summarises decisions made during design so the intent makes sense. architecture, framework and implementation choices belong to the build (openspec), not this doc.
- screen references live in `docs/design/screens/` (see below). where the doc and an image disagree, the doc wins.

## 🖼️ screen references

export from the design canvas and save with these names:

| file | shows |
|---|---|
| `cover-word.png` | cover screen, word view (searched `كاتبون`, showing `كَاتِب`) |
| `cover-root.png` | cover screen, root view (`ك ت ب`) |
| `cover-pattern.png` | cover screen, pattern view (`فَاعِل`) |
| `unfolded-word.png` | unfolded screen, word left, root/pattern tabs right |
| `cover-landing.png` | cover screen, landing |
| `unfolded-landing.png` | unfolded screen, landing |
| `cover-search.png` | cover screen, live results while typing `كتب` |
| `unfolded-search.png` | unfolded screen, live results in three columns |
| `cover-word-dark.png` | dark theme, cover word view |
| `cover-landing-dark.png` | dark theme, cover landing |
| `unfolded-word-dark.png` | dark theme, unfolded |

screen sizes in the mockups were estimated from the samsung galaxy z fold8 (cover ~10:16 portrait, inner ~4:3 landscape). treat them as two representative widths, not device-specific targets.

## 🧭 product in one minute

rhizai is a personal learning tool, not a full dictionary app. the core idea: most arabic words are a **root** (usually 3 consonants carrying a core meaning) poured into a **pattern** (a template carrying a grammatical/semantic role). seeing both, every time, is the point.

- **word:** an entry (`كَاتِب` kātib, "writer").
- **root:** `ك ت ب` k-t-b, core idea "writing", plus the words built from it.
- **pattern:** `فَاعِل` fāʿil, "the one who does it", plus the same pattern on other roots.
- **inflected forms:** searching `كاتبون` (writers) resolves to its base word `كَاتِب` and says which form was searched.

design principles that drove every decision:

1. **calm over complete.** progressive disclosure. default views show the minimum; depth is one tap away. cramped or busy layouts work against learning.
2. **paper, not app.** warm, quiet, e-reader feel in both themes.
3. **arabic is the hero.** arabic is always larger than surrounding english, and never so small that dots become hard to distinguish.
4. **root + pattern = meaning.** surface the breakdown wherever it helps (word view formula line, pattern chips in lists, patterns in search results).

## 📐 layout and responsiveness

two layout modes, chosen by available width (container or viewport query, not device detection):

### narrow (cover screen, phones)

- single column, full-height scroll.
- **view strip** at the top switches between word / root / pattern views of the current entry. only show segments that apply (e.g. no pattern segment if none is known).
- the wordmark sits at the top of the scrolling content and **scrolls away** with it.
- **bottom bar** floats over content: reading-mode button, search pill, menu button.
- content scrolls *under* the bottom bar; reserve bottom padding so the last item can scroll clear of it.

### wide (unfolded / tablet / desktop)

- wordmark is **pinned** at the top, spanning full width, with equal space above and below.
- two equal panes below it:
  - **left:** word view (the entry itself).
  - **right:** tabbed **root / pattern** views of that entry.
- each pane **scrolls independently**. the divider between panes always spans the full height below the header.
- the bottom bar is a centred group (reading-mode button, search pill, menu button) floating over both panes.
- selecting a word in the root or pattern lists loads it into the left pane (master/detail).

### landing (both widths)

- name, tagline, one-line description and search pill, centred both horizontally and vertically as one group.
- no reading-mode or menu buttons.
- search pill sized to its placeholder, not full width; no shadow (it isn't floating here).

### spacing feel

generous. list rows ~64px tall, section gaps ~16px, entry headers with ~28px above and ~24px below. when space is tight, prefer scrolling over compressing spacing.

## 🎨 theme and colour

the light theme is a warm paper look; the dark theme mirrors it as "e-reader at night" (warm charcoal paper, sepia text), not pure black/white.

all colour should flow through semantic tokens. light/dark/system modes swap the token set. token names follow the **shadcn/ui** convention (a surface token paired with a `-foreground` token for text on it) so they drop straight into shadcn if that's the chosen library, and read naturally if not.

values are given in hex for readability; shadcn themes use `oklch()`, so convert when wiring them up.

| token | role in rhizai | light | dark |
|---|---|---|---|
| `background` | page background; also the selected segment in tab strips | `#FAFAF8` | `#1C1A17` |
| `foreground` | primary and secondary text | `#1A1A1A` | `#ECE6DA` |
| `card` / `card-foreground` | list boxes, cards, search pill, round buttons | `#FFFFFF` / foreground | `#24221E` / foreground |
| `popover` / `popover-foreground` | menu popover, modals | same as `card` | same as `card` |
| `primary` / `primary-foreground` | links, focusable emphasis | `#2F5D8A` / `#FFFFFF` | `#8FB3D9` / `#1C1A17` |
| `secondary` / `secondary-foreground` | neutral meaning pill, searched-form callout | `#F0F0EC` / foreground | `#2E2B27` / foreground |
| `muted` | tab strip background | `#EFEFEA` | `#2A2723` |
| `muted-foreground` | labels, subtitles, icons, placeholders | `#5C5C5C` | `#A39B8C` |
| `accent` / `accent-foreground` | highlighted "you are here" row, hover/selected backgrounds | `#F5F8FB` / foreground | `#262B30` / foreground |
| `border` | card borders and row dividers | `#E4E4DF` | `#36322D` |
| `input` | search pill and round button borders | `#DADAD4` | `#403B35` |
| `ring` | focus ring | `#2F5D8A` | `#8FB3D9` |
| `root` / `root-foreground` | **custom.** root pill background / root accent text | `#EEF3F8` / `#1F4266` | `#26303B` / `#A9C4E3` |
| `pattern` / `pattern-foreground` | **custom.** pattern pill background / pattern accent text | `#F6F1E8` / `#5A3E12` | `#362D20` / `#E2C48E` |

notes:

- **`accent` is not a brand colour.** in shadcn it's the subtle hover/selected background. root blue and pattern amber live in the custom `root` and `pattern` tokens, never in `accent`.
- **root is blue, pattern is amber/brown, everywhere.** that colour coding is a learning aid; keep it consistent (pills, formula line, chips, result columns).
- the mockups used a few extra shades (a slightly darker secondary text, a lighter row divider, a whiter selected tab, a stronger landing field border). these are dropped in favour of the shadcn defaults above; small differences are fine.
- text and accents were chosen to meet WCAG AA contrast on their backgrounds in both themes. re-check after any change, especially `muted-foreground` on `card` in dark.
- shadows only on things that genuinely float over content (bottom bar, popovers, modals), using the framework's shadow scale (a soft medium shadow in light, a heavier one in dark). nothing else gets a shadow.
- no gradients except the bottom fade (see components).

## 🔤 typography

three families, each with one job:

| family | used for | notes |
|---|---|---|
| `Aref Ruqaa` (bold) | wordmark only | always lowercase `rhizai`. use CSS `text-box: trim-both cap alphabetic` (or equivalent) so its tall built-in line metrics don't push it off-centre. |
| `Inter` (400/500/600) | all english UI text | any clean, highly legible sans is acceptable if the framework ships one. |
| `Noto Naskh Arabic` (400/600) | **all** arabic text | chosen for legibility of dots and harakat. this is a firm choice; a user font switcher may come later. |

indicative sizes:

| use | size |
|---|---|
| entry hero arabic (word/root/pattern headers) | 40 to 44px |
| list row arabic | ~30px |
| tab strip arabic, formula line, search input arabic | 22 to 26px |
| arabic inline inside english subtitles | ~19px |
| english body / row titles | 15px |
| english subtitles, secondary | 14px |
| small labels (uppercase, tracked) | 13px |
| wordmark | ~28px header, ~56px landing |

**readability rule:** standalone arabic should never drop below ~22px, and inline arabic never below ~19px. at smaller sizes, dot groups (ب ت ث, ج ح خ) become hard for a learner to tell apart. if english needs to grow to keep proportions, grow it.

set `lang="ar"` and `dir="rtl"` on arabic spans. let the browser handle bidi in mixed lines.

## 🧩 components

### wordmark header
lowercase `rhizai` in aref ruqaa. equal space above and below. scrolls away on narrow; pinned on wide; hidden while the search keyboard is open on wide.

### view strip (narrow) / tabs (wide)
segmented control on a `muted` background, selected segment on `background` with a soft shadow. each segment shows an english label over its arabic (`Word / كَاتِب`, `Root / ك ت ب`, `Pattern / فَاعِل`) so you can see what's behind it without opening it. only show segments that apply to the current entry.

### entry header
centred stack: small uppercase type label (`NOUN`, `ROOT`, `PATTERN`), hero arabic, transliteration, then a single meaning pill (`secondary` for words, `root` for roots, `pattern` for patterns). pill text is just the meaning, no prefixes ("writing", not "core idea: writing").

### formula line (word view)
`ك ت ب (writing) + فَاعِل (the doer) = writer`, root part in `root-foreground`, pattern part in `pattern-foreground`. only render when **both** the root gloss and the pattern meaning are known; never show half of it.

### searched-form callout (word view)
shown below the formula line when the search was an inflected form: "you searched `كَاتِبُونَ` (kātibūna), the plural: **writers**". include the form label (plural, past tense, etc.) when the data has it, otherwise "a form of".

### list rows
used for root members, pattern examples and search results. english meaning on top, subtitle beneath (transliteration · pattern or root · short gloss), arabic large on the trailing side. ~64px min height. the current entry's row is highlighted with `accent`. rows that navigate are links; others are plain.

### collapsible section rows (word view)
"more meanings", "in egyptian / levantine", "etymology", "all forms (plurals / conjugation)". collapsed by default, chevron indicates expand. label for the forms row adapts to part of speech.

### source line
small, centred, at the end of each view's content: "source: wiktionary · CC BY-SA 4.0", linking to the exact wiktionary page for that entry. on wide, merge into one line in the left pane that names both pages in view ("sources from wiktionary: `كاتب` and `ك ت ب`"), with the second link following the active tab.

### bottom bar
- **reading-mode button** (round, leading side): cycles reading modes (see behaviours). shows `حَ` or `ح` plus a tiny mode label.
- **search pill** (centre): search icon, input, clear button (clear only visible when there's text). width only needs to fit a single word comfortably.
- **menu button** (round, trailing side): hamburger icon.
- all three use `card`, an `input` border and a soft floating shadow. icons ~20 to 22px so they balance with 24px arabic input text.

### bottom fade
a gradient from transparent to `background` (~112px tall) behind the bottom bar on scrolling views, so content tucks away under the controls instead of colliding with them. non-interactive.

### menu popover
anchored above the menu button. contents: theme segmented control (light / dark / system), divider, "about", "attributions & licence". tap outside to dismiss.

### modals
centred card over a dimmed scrim. title, close button, body. dismiss via close button, scrim tap or escape. used for:
- **about:** one-paragraph description, version, `© 2026 odysseusdev` (linked to github), and "dictionary content by wiktionary contributors, CC BY-SA 4.0".
- **attributions & licence:** wiktionary contributors under CC BY-SA 4.0 (linked), extraction via wiktextract / kaikki.org, note that pattern meanings and root summaries are written for the app.

### live results
- **narrow:** results fill the space above the bottom bar (which sits above the keyboard). result count line, then grouped sections: **words**, **roots**, **patterns**.
- **wide:** wordmark hidden; three equal columns, **words | roots | patterns**, each with a heading and count. columns stay in fixed positions; an empty column shows a muted dashed empty state rather than collapsing.
- **patterns fallback:** if the query matches no pattern directly, show "patterns · in these results": the patterns of the matched words (e.g. `فَعَلَ` from `كَتَبَ`, `فُعُل` from `كُتُب`).

## 🖱️ behaviours

### search
- live results on every keystroke (debounce only if search ever becomes remote).
- arabic and english input in the same field; `dir="auto"` so typing direction follows the text.
- **forgiving arabic matching:** ignore harakat; treat alif/hamza variants (أ إ آ ا), ة/ه and ى/ي as equivalent.
- **inflected forms** resolve to their base entry (`يكتبون` → `كَتَبَ`, `كاتبون` → `كَاتِب`), and the word view shows the searched-form callout.
- ambiguous bare text returns every candidate (`كتب` → `كَتَبَ` and `كُتُب`).
- **selecting a result:**
  - word → word view of that word.
  - root → narrow: root view. wide: the root's base word (form I verb, else its first listed lemma) loads in the left pane and the root tab opens on the right, with that word highlighted.
  - pattern → narrow: pattern view. wide: the first example word loads left and the pattern tab opens right.

### navigation
- narrow: the view strip switches word / root / pattern. horizontal swipe should also switch between them, in strip order.
- wide: root / pattern tabs on the right; selecting from either list updates the left pane.
- tapping a root or pattern anywhere it appears (pills, list subtitles, results) navigates to it.

### reading mode
one button cycling three states:

1. **full:** harakat + transliteration
2. **vowels:** harakat only
3. **bare:** plain script, no transliteration

harakat-off-with-transliteration is intentionally not a state (transliteration gives the vowels away). the chosen mode applies to all arabic app-wide and persists per device (e.g. local storage, with a safe fallback to "full" if storage is unavailable).

### theme
light / dark / system in the menu. system follows the OS setting. persists per device.

### conditional display
- show only the views/tabs that apply to an entry.
- hide the formula line unless both parts are known.
- hide a word's pattern when it can't be derived reliably (weak roots with و ي ء, quadriliteral roots) rather than show a wrong one.
- section rows only appear if their content exists.

## 🎞️ motion

keep motion short and purposeful. all motion respects `prefers-reduced-motion` (switch instantly).

| motion | spec (indicative) |
|---|---|
| **tab / view slide** | switching word ↔ root ↔ pattern (narrow) or root ↔ pattern (wide) slides content horizontally in the direction of travel. ~280ms, ease-out (e.g. `cubic-bezier(0.2, 0, 0, 1)`). wide version is prototyped on the canvas. |
| **landing → results** | on first search, the centred landing pill slides down to its bottom-bar position while the landing text fades out; the pill gains its floating shadow as it lands. the reading-mode and menu buttons fade/scale in either side. ~300 to 350ms. |
| **popover / modal** | quick fade + slight scale or rise (~150 to 200ms). scrim fades. |
| **collapsible rows** | height expand with chevron rotation (~200ms). |

## ♿ accessibility

- touch targets ≥44px.
- real buttons, links, inputs and labels; tabs/segments expose selected state; icon-only buttons have accessible names (reading-mode button announces the current mode).
- `lang`/`dir` on all arabic.
- WCAG AA contrast in both themes.
- reduced motion honoured everywhere.
- focus visible and logical, including into and out of popovers and modals (escape closes).

## 📚 content and attribution

- dictionary content is CC BY-SA 4.0 from wiktionary contributors. every entry view links its source page; the attributions modal covers the rest.
- the copyright in the about modal covers the app itself, not the dictionary content. keep the "dictionary content by wiktionary contributors" sentence next to it.
- root core-idea glosses ("writing") and pattern meanings ("the one who does it", "place of") are curated by the app. a list of ~15 to 20 common patterns covers most beginner needs.
- don't use the wiktionary name or logo as branding.

## 🔧 technical context (summary only)

decisions made while designing, included so the design intent makes sense. they are **not** prescriptive; the build decides how.

- **data source:** a bulk download of wiktionary-derived arabic data from kaikki.org (produced by wiktextract) rather than live API calls. live freshness isn't needed for a beginner's dictionary.
- **search needs:** normalised arabic matching, an index of inflected forms back to base entries, english gloss search, and root/pattern lookup.
- **roots:** come from wiktionary's root data (root templates / root pages).
- **patterns:** verb forms (I to X) are tagged in the data; noun patterns are derived by mapping root letters onto ف ع ل, which works reliably only for regular roots.
- **licensing:** CC BY-SA 4.0 attribution as above. if any live wikimedia API calls are ever added, they need a descriptive user-agent per wikimedia's policy.

## 🚧 open / later

not in scope for v1, recorded so they aren't lost:

- **filter chips** (all · words · roots · patterns) above results, if english searches return long lists.
- **arabic font switcher** (user preference; amiri is a candidate).
- **beginner / intermediate level** setting controlling which sections start expanded.
- **saved words** and CSV export for anki.
- **audio pronunciation** and **word frequency** (deliberately skipped for now).
- **shrinking header** on scroll, if the scroll-away wordmark ever feels wrong.
- **long-press** on the reading-mode button to jump straight to a mode.
- dark/light refinements once real content is in.

## 🚫 non-goals

- not a sentence or phrase parser.
- not a general-purpose dictionary; optimised for a single learner's lookups.
- no accounts, sync or social features implied by this design.
