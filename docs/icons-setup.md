# icons setup

the icons are made from the Aref Ruqaa bold glyph outlines (OFL licence), so they match the wordmark. the outlines are embedded in the svgs, so there is no font to load and no attribution is needed in the app ui.

`docs/icons/` holds the source files. the app serves copies from `assets/` (vite's `publicDir`), which is why the paths in `index.html` start at `/`.

## files

| file | use |
|---|---|
| `logo.svg` (from `rhizai-logo.svg`) | the full wordmark. it uses `currentColor`, so it takes the text colour where it is inlined and is black when opened on its own. not used in the readme, which needs a background in both github themes |
| `rhizai-mark.svg` | the "r" on a paper rounded square. used in the readme and for social images |
| `favicon.svg` | the browser favicon. it switches to the dark palette when the browser is in dark mode |
| `favicon.ico` | the fallback favicon (16, 32, 48) |
| `apple-touch-icon.png` | the ios home screen icon, 180 x 180, full bleed (ios rounds the corners) |
| `icon-192.png`, `icon-512.png` | the web app manifest icons |
| `icon-maskable-512.png` | the android adaptive icon, full bleed paper with the glyph inside the 80% safe zone |
| `manifest.webmanifest` | name, colours and the icons above, so the app can be installed |

## where they are wired in

- `index.html` links the favicons, the apple touch icon, the manifest and two `theme-color` metas (light and dark).
- `src/app/head-assets.node.test.ts` checks that every link and manifest icon exists and that each png is the size the manifest says.

## notes

- colours are the light theme's `background` (`#FAFAF8`) and `foreground` (`#1A1A1A`). the dark favicon uses `#1C1A17` and `#ECE6DA`.
- the `theme-color` metas follow the operating system's light or dark setting, not the in-app theme toggle.
- the manifest only makes the app installable. there is no service worker and no offline mode.
- to change an icon, edit the source in `docs/icons/`, copy it to `assets/`, and keep the png sizes the manifest lists.
