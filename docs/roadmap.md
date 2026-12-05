# roadmap

what could come next, as minor releases. nothing here is committed to. each item becomes an openspec change when it is picked up (`/openspec-explore`, then `/openspec-propose`), and leaves this list when it ships.

## next up

- **arabic font and text size settings** (`add-arabic-display-settings`). noto naskh stays the default, amiri is the alternative, and text size has standard, large and larger. both sit in settings and drive its preview. follows `add-settings-and-support`.
- **simple transliteration** (`add-simple-transliteration`). a full second scheme next to the scholarly one: doubled long vowels, capitals for the emphatic letters, numbers or marks for the glottal stop and ayn, chosen in settings.
- **filter chips** (all, words, roots, patterns) above results, for english searches that return long lists.

## later

- **saved words** on the device, with a csv export for anki.
- **beginner and intermediate setting** that controls which sections start expanded.
- **long-press on the reading-mode button** to jump straight to a mode.
- **shrinking header** on scroll, if the scroll-away wordmark ever feels wrong.
- **dark and light refinements** once more real content has been read in both.

## known quirks

- **double "copied" on newer android.** android 13 and later show their own "copied" pill when any app writes to the clipboard, so it appears over rhizai's chip. a web page can't turn it off, and the check icon and chip still work, so it stays.

## decided against, for now

- audio pronunciation and word frequency.

## not goals

- a sentence or phrase parser.
- a general-purpose dictionary. rhizai is built for one learner's lookups.
- accounts, sync or social features.

## what guides every choice

- **calm over complete.** show the minimum by default, and keep depth one tap away.
- **paper, not app.** a warm, quiet, e-reader feel in both themes.
- **arabic is the hero.** it is always larger than the english around it, and never so small that dots are hard to tell apart.
- **root plus pattern gives meaning.** show the breakdown wherever it helps.
