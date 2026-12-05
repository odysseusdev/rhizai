<div align="center">

<img src="assets/rhizai-mark.svg" width="120" alt="rhizai" />

# rhizai

[![ci](https://img.shields.io/github/actions/workflow/status/odysseusdev/rhizai/ci.yml?style=for-the-badge&labelColor=363a4f&label=ci&logo=github&logoColor=white)](https://github.com/odysseusdev/rhizai/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/odysseusdev/rhizai?style=for-the-badge&labelColor=363a4f&color=f5a97f&logo=github&logoColor=white)](https://github.com/odysseusdev/rhizai/releases)
[![platform](https://img.shields.io/badge/platform-web_%2B_pwa-eed49f?style=for-the-badge&labelColor=363a4f&logo=pwa&logoColor=white)](https://rhizai.odysseusdev.io)
![license](https://img.shields.io/badge/license-MIT-a6da95?style=for-the-badge&labelColor=363a4f)

a root-first arabic dictionary.

a dictionary for arabic learners where every word shows the root and pattern it's built from. named for the greek word for roots.

[what is rhizai?](#what-is-rhizai) | [getting started](#getting-started) | [scripts](#scripts) | [documentation](#documentation) | [contributing](#contributing) | [licence](#licence)

[open the app](https://rhizai.odysseusdev.io)

</div>

## what is rhizai?

most arabic words are built from a root, usually three letters that carry a core idea, fitted into a pattern that shapes the meaning. the root `ك ت ب` is about writing, and the pattern `فَاعِل` means "the one who does it", so together they make `كَاتِب`, "writer". learning roots and patterns lets you work out whole families of words instead of memorising each one. rhizai is a dictionary that shows you this for every word.

what you can do:

- **see how a word is built.** open a word and its root and pattern sit beside it, with a short line showing how they combine.
- **search the way you read.** type arabic or english, with or without vowel marks, and without worrying about alif and hamza spelling variants. you can type a word as it appears in a sentence and still find it: `كاتبون` ("writers") finds `كَاتِب` and tells you which form you searched. words with "the", "with" or "her" joined on, like `بالكتاب` ("with the book") or `كتابها` ("her book"), find the word underneath.
- **look closer when you want to.** extra meanings, plurals and other forms, and where a word comes from open when you tap them. arabic in these notes links to the words it names, so you can follow one word to the next.
- **read it your way.** arabic is always the biggest thing on screen. a reading mode shows everything (vowel marks and transliteration, the arabic written in latin letters), just the vowel marks, or the bare letters. settings (in the menu) also let you pick light, dark or system, the arabic font (noto naskh or amiri), the arabic text size, and a scholarly transliteration (`kātib`) or a simple one (`kaatib`, with `3` for ayn and `2` for the glottal stop). a live preview shows each choice, and they are saved on your device.
- **use it anywhere.** one column with swipeable views on a phone, and a word beside its root and pattern on a fold or laptop. you can install it as an app.
- **small extras.** copy the heading word, press Cmd or Ctrl+K to search, see your last searches on the landing screen, and open the about, support, and attributions and licence dialogs from the menu.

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
