# roadmap

what could come after v1.0.0, as minor releases. nothing here is committed to. each item becomes an openspec change when it is picked up (`/openspec-explore`, then `/openspec-propose`), and leaves this list when it ships.

## next up

- **tappable arabic words in text.** arabic inside meanings and etymology links to its entry when it is in the dictionary.
- **clitic stripping in search.** find a word when it carries a prefix or suffix such as `وَ`, `بِ`, `ال` or a pronoun ending.
- **filter chips** (all, words, roots, patterns) above results, for english searches that return long lists.

## later

- **saved words** on the device, with a csv export for anki.
- **arabic font switcher** as a user preference. amiri is a candidate.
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
