@AGENTS.md

<!-- argo template. claude-only additions. everything shared lives in AGENTS.md. -->

## claude only
- plan tier 3 work with openspec: `/openspec-explore` then `/openspec-propose` (or `/openspec` and just ask). check a finished change with the `spec-checker` agent before archiving.
- use serena for code navigation: find symbol, find references and rename, before grepping for code across the repo. content and copy edits (prose in strings, markdown, mdx) don't need it, and text mentions are a grep job.
