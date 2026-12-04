# deployment

rhizai is a static site. vercel builds it from the committed data in `data/generated/`, so no wiktionary dump is needed.

live at https://rhizai.odysseusdev.io

## settings

`vercel.json` holds them, so the dashboard can stay on its defaults.

- install: `bun install --frozen-lockfile`
- build: `bun run build:app`
- output: `dist`
- every path that is not a file serves `index.html`, so a refresh or a shared link on `/word/12` or `/search?q=...` works (react-router owns those paths).
- `/assets/*` is cached for a year and marked `immutable`. the filenames are hashed, and the big data files live there, so repeat visits are cheap.
- `index.html` and `manifest.webmanifest` are revalidated every time, so a new release shows up straight away.
- `X-Content-Type-Options` and `Referrer-Policy` are set on everything. there is no content security policy yet.

## first-time setup

1. in vercel, import the github repo. the framework preset is vite and the settings above are picked up from `vercel.json`.
2. add the domain `rhizai.odysseusdev.io` under the project's domains.
3. at the dns host for `odysseusdev.io`, add the record vercel shows (normally a `CNAME` for `rhizai` pointing at `cname.vercel-dns.com`).
4. turn on deploys from `main`. every pull request also gets a preview url, which is the easiest way to check a change on a phone.

## releasing

merging to `main` deploys it. a refreshed dictionary is a normal pull request (see [data-refresh.md](data-refresh.md)), so it deploys the same way.
