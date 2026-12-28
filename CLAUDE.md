# CLAUDE.md

## Working with the backlog

[BACKLOG.md](./BACKLOG.md) tracks proposed work. Items are candidates, not commitments.

When shipping a backlog item: branch off `main` as `vX.Y.Z`, move the entry to CHANGELOG.md, bump the version where `## Version tracking` says, build, commit, push, then open a PR with `gh pr create`.

## Terminology

Use the terms defined under [Terminology in README.md](./README.md#terminology) in code, UI text and docs. In particular, a collection of challenges is a *deck*, never a *set*. Update that table before introducing a new term.

## Version tracking

Version is derived from CHANGELOG.md — the latest `## [X.Y.Z]` heading is the current version. No separate version file is maintained.
