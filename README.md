<div align="center">

<img src="assets/rhizai-mark.svg" width="120" alt="rhizai" />

# rhizai

a root-first arabic dictionary.

a dictionary for arabic learners where every word shows the root and pattern it's built from. named for the greek word for roots.

[what is rhizai?](#what-is-rhizai) | [getting started](#getting-started) | [scripts](#scripts) | [documentation](#documentation) | [contributing](#contributing) | [licence](#licence)

[open the app](https://rhizai.odysseusdev.io)

</div>

## what is rhizai?

- look up a word and see its root (like `ك ت ب`, "writing") and its pattern (like `فَاعِل`, "the one who does it") side by side, with the formula that joins them.
- search with inflected forms: `كاتبون` finds `كَاتِب` and tells you which form you searched. harakat, alif and hamza variants are ignored, and so are particles and pronouns stuck onto a word (`بالكتاب`, `كتابها`).
- open a word's extra meanings, plurals and forms, and etymology, which load only when you ask for them.
- three reading modes (full, vowels, bare), light and dark themes, and arabic always the biggest thing on screen.
- phones and wide screens: one column with swipeable views on a phone, and a word beside its root and pattern on a fold or laptop.
- small conveniences: copy the heading word, Cmd or Ctrl+K to search, your last searches on the landing screen, and install it as an app.

built for a single learner's lookups, not as a full dictionary.

## getting started

### prerequisites

- [bun](https://bun.sh)
- chromium for the e2e tests, once per machine: `bunx playwright install chromium`

### run locally

```bash
bun install
bun run dev
```

the app runs at http://localhost:5173. the dictionary data is committed in `data/generated/`, so you don't need the wiktionary dump to run it.

## scripts

| command | what it does |
|---|---|
| `bun run dev` | start the app with hot reload |
| `bun run build:app` | build the app into `dist/` |
| `bun run preview` | serve the built app |
| `bun run lint` | check with biome (`bun run format` fixes) |
| `bun run typecheck` | typescript, strict |
| `bun run test` | unit and component tests (vitest) |
| `bun run e2e` | browser tests (playwright, chromium) |
| `bun run fetch` | download the wiktionary dump into `.cache/` |
| `bun run build` | rebuild `data/generated/` from the dump |

## data

words, roots and forms come from wiktionary contributors, through the kaikki.org extract, under cc by-sa 4.0. roots and noun patterns are inferred and checked against the roots wiktionary states, and root glosses and pattern meanings are written for the app. the dump date is in `data/generated/manifest.json`. to rebuild, see [data-refresh.md](docs/data-refresh.md).

## documentation

- [roadmap](docs/roadmap.md): what's planned next, which becomes openspec changes as each item is picked up.
- [deployment](docs/deployment.md): vercel settings, the domain and how a release goes out.
- [releasing](docs/releasing.md): how a release is made.
- [data refresh](docs/data-refresh.md): rebuilding the dictionary from a new dump.
- [openspec/](openspec): the specs and the record of each change.

## contributing

see [CONTRIBUTING.md](CONTRIBUTING.md).

## licence

the code is mit. see [LICENSE](LICENSE). dictionary content is derived from wiktionary contributors' work and stays under cc by-sa 4.0, with attribution in the app.
