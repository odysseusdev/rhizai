# contributing

rhizai is a personal learning project, but issues and pull requests are welcome.

## how changes are planned

new behaviour is written up first as an openspec change in [openspec/changes](openspec/changes): a proposal, specs, a design and tasks. the code follows once that's agreed. small fixes (typos, copy, one-place bugs) can go straight to a pull request.

## branches and commits

- never commit straight to `main`. work on a branch and open a pull request.
- branches are `<type>/<short-kebab-description>`, two to five words, verb first, like `feat/add-dictionary-data`.
- commits use conventional commits with a scope, like `feat(data): ...` or `fix(search): ...`.
- pull request titles follow the same format. pull requests are squash merged, so the title becomes the commit on `main`, and [release please](docs/releasing.md) builds the next release from those commits.

## before you open a pull request

- lint, typecheck and tests all pass.
- changes to logic (utils, services, data transforms, validation) come with tests, and bug fixes start with a failing test.
- ui changes cover loading, empty and error states, and meet wcag 2.2 aa.

## dictionary content

the dictionary data comes from wiktionary contributors under cc by-sa 4.0. to fix a word's meaning or root, the best place is wiktionary itself, and it'll flow into rhizai on the next data refresh.
