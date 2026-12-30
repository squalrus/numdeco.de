# CLAUDE.md

## Commands

- `npm run dev`: local dev server
- `npm run server`: local lobby server, which **Play with friends** needs
- `npm test`: run the tests. Use this rather than `npx vitest`, which finds no tests on Windows when the folder is opened with a lowercase drive letter.
- `npm run build`: type-check and build to `dist/`

Before shipping, run both `npm test` and `npm run build`.

## Deployment

Merging to `main` deploys to Netlify, so treat a merge as a release. Build settings and headers live in `netlify.toml`; change them there, not on the Netlify website. The build runs on Linux, where file names are case-sensitive.

The lobby server in `server/` deploys to Cloudflare, also from `main`, with its settings in `wrangler.jsonc`. It shares code with the site: `src/live/protocol.ts`, `src/live/race.ts`, `src/live/duel.ts`, `src/usage/events.ts`, `src/decks/publishing.ts` and the game rules. When a change to messages or scoring would confuse an older site or server, raise `PROTOCOL_VERSION`.

## Usage counter

`src/usage/events.ts` lists everything that may be counted. Before adding an event, update the privacy page in both languages. Never count anything that identifies a player, a deck or a score.

The one exception is a listed deck, which has public counts of its own: `src/decks/publishing.ts` and `server/DecksObject.ts`. A deck is listed when its maker publishes it or, for a generated deck, when someone likes it. Never send the ID of any other deck there: a hand-picked deck's ID holds numbers someone typed, so a like must never list one. For a daily deck's likes and finished games, send only its day.

## Working with the backlog

[BACKLOG.md](./BACKLOG.md) tracks proposed work. Items are candidates, not commitments.

When shipping a backlog item: branch off `main` as `vX.Y.Z`, move the entry to CHANGELOG.md, bump the version where `## Version tracking` says, add the release's line for players to `src/changelog/entries.ts`, build, commit, push, then open a PR with `gh pr create`.

## Terminology

Use the terms defined under [Terminology in README.md](./README.md#terminology) in code, UI text and docs. In particular, a collection of challenges is a *deck*, never a *set*. Update that table before introducing a new term.

## Interface text

Never write text for players directly in a component. Add it to `src/text/en.ts` first, then to `src/text/de.ts`; the build fails if a translation is missing. Use `useText()` to read it. The lines in `src/changelog/entries.ts` and the designers' page in `src/style/` are the exceptions: they are only in English.

## Version tracking

Version is derived from CHANGELOG.md — the latest `## [X.Y.Z]` heading is the current version, and the site's footer reads it from there. Keep `package.json` in step by running `npm version X.Y.Z --no-git-tag-version`, which updates the lock file too. A test fails if they differ.
