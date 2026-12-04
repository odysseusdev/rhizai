# releasing

releases are made by [release please](https://github.com/googleapis/release-please). nothing is tagged by hand.

## how it works

1. pull requests are squash merged into `main`, so each one lands as a single conventional commit (its title).
2. on every push to `main`, the `release please` workflow reads the commits since the last release. if any should release, it opens or updates a release pull request.
3. the release pull request bumps `version` in `package.json` (the about dialog reads it) and adds to `CHANGELOG.md`.
4. merging that pull request creates the `vX.Y.Z` tag and the github release. vercel deploys `main` as usual.

## what each commit type does

| type | release |
|---|---|
| `feat` | minor, like 1.0.0 to 1.1.0 |
| `fix` | patch, like 1.0.0 to 1.0.1 |
| `feat!` or a `BREAKING CHANGE:` footer | major |
| `docs`, `chore`, `build`, `test`, `ci` | none on their own. they ride along in the next release |

## notes

- the pull request title is the commit message, so keep it a conventional commit with a scope: `feat(search): ...`.
- the release pull request is opened with the default github token, which means ci does not run on it. open the pull request, and if you want a green check on it, close and reopen it, or push an empty commit to its branch. it only changes the version and the changelog.
- the baseline is in `.release-please-manifest.json` (1.0.0, the first release, which was made by hand). release please keeps that file up to date.
- to hold a release back, leave the release pull request open. it keeps collecting commits.
