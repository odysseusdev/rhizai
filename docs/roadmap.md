# roadmap

what could come next, as minor releases. nothing here is committed to. each item becomes an openspec change when it is picked up (`/openspec-explore`, then `/openspec-propose`), and leaves this list when it ships.

## next up

- **search by simple spelling**. typing the simple scheme finds words (`kitaab`, `3ilm`, `7ubb`). search already folds macrons and dots, so `kitab` works today.

## later

- **saved words** on the device, with a csv export for anki.
- **beginner and intermediate setting** that controls which sections start expanded.
- **dialects** (egyptian, levantine) shown alongside modern standard arabic, chosen in settings. needs new data from wiktionary's dialect entries and a pipeline change.
- **search history setting.** turn recording of recent searches off, and clear them, from settings. the list on the landing screen already has its own clear button.
- **undo for clearing recent searches.** a toast with undo after the clear button, in place of clearing for good straight away.
- **offline dictionary.** a service worker so the dictionary works without a connection, with the data version and an update in settings. the app is installable today but still needs a connection.
- **full-screen settings page on narrow screens**, if settings keeps growing. the dialog was kept for now.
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
