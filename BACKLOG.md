# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |
| 9 | R85 | [Change History to Stats, and add more stats](#change-history-to-stats-and-add-more-stats) | Interface | M | M | — |
| 9 | R86 | [Make popular decks cooler](#make-popular-decks-cooler) | Interface | M | M | — |
| 9 | R88 | [Audit test relevance and value](#audit-test-relevance-and-value) | Platform | M | M | — |
| 7 | R83 | [More themes, bought with coins from games played](#more-themes-bought-with-coins-from-games-played) | Interface | L | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

No open items.

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | limitation | M | M | — | — |
| 9 | R85 | [Change History to Stats, and add more stats](#change-history-to-stats-and-add-more-stats) | feature | M | M | — | — |
| 9 | R86 | [Make popular decks cooler](#make-popular-decks-cooler) | improvement | M | M | — | — |
| 7 | R83 | [More themes, bought with coins from games played](#more-themes-bought-with-coins-from-games-played) | feature | L | M | — | — |
| 5 | R87 | [Move the privacy page to Markdown](#move-the-privacy-page-to-markdown) | improvement | M | L | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R88 | [Audit test relevance and value](#audit-test-relevance-and-value) | cleanup | M | M | — | — |
| 5 | R84 | [Consider IndexedDB for game records](#consider-indexeddb-for-game-records) | limitation | M | L | — | — |

---

## 📝 Open

### Number engine

### Gameplay

### Interface

#### Decide on a German Impressum (legal notice)

**Ref:** R54
**Type:** limitation
**Depends:** —
**Why** — German law requires many business websites to have a legal notice (Impressum) with a postal address and a quick way to reach the publisher. The pages under `/de/` are clearly aimed at Germany, so the site may need one, and a missing one can lead to a formal legal warning.
**Notes:** A decision before it is a feature: does the site need one, given that the publisher is a US company? That needs legal advice, and an address Chad is willing to publish. If yes, it's a page at `/de/impressum`, linked from the footer on German pages, with its title and description under `pages` in `src/text/de.ts` and its address in `src/pages/address.ts`, `netlify.toml` and `public/sitemap.xml`. The postal address must be one where legal mail arrives, so a PO box isn't enough, and it must not be published without asking Chad. Check the privacy page's wording on the contact address at the same time.

#### More themes, bought with coins from games played

**Ref:** R83
**Type:** feature
**Depends:** —
**Why** — Playing is the only thing that changes the look of the game, so there's little reason to keep playing once the default look is familiar. Earning coins from games and spending them on new themes gives a reason to keep playing, without any payment or account.
**Notes:** Open questions: how many coins a game earns (by game type, or by number of games played, or by score), whether a theme is only colours or also a font or sound, and whether coins are kept per browser, as scores are. Coins and owned themes would be saved in the browser like other settings, so the privacy page's list of what the browser saves would need a line for them, in both languages. Themes must still work in light and dark mode.


#### Change History to Stats, and add more stats

**Ref:** R85
**Type:** feature
**Depends:** —
**Why** — History mostly lists games one by one, and the numbers that say how you're doing, such as personal bests and the graphs, are tucked under it. A Stats page would put the numbers first, and more of them (for example how accuracy and time change over weeks, or which numbers are missed most) would help players see progress.
**Notes:** Open questions: should Stats replace the list of games, or sit beside it under its own name? Which new stats matter most? All of this comes from the games saved in the browser (`src/results/HistoryScreen.tsx`, `stats.ts`, `StatCards.tsx`, `plays.ts`), so the privacy page needs no change. The rename touches the navigation label, the page title and description in `src/text/en.ts` and `de.ts`, and the History paragraph in README.md. Old links to `/history` should keep working.

#### Make popular decks cooler

**Ref:** R86
**Type:** improvement
**Depends:** —
**Why** — The Popular decks list is plain text rows, so it doesn't feel like a place to browse. Making it look better and easier to scan would make it more fun to find a deck to play.
**Notes:** Three asks, to confirm before building: (1) use the segment number font, the one the game shows its numbers in, for the numbers 1 to 10 in the list; (2) make each row's scale, the bar or size that shows how popular a deck is, change with its numbers, so bigger counts look bigger; (3) show a separate section for each deck type (Daily, Practice, Time Attack, Endless, built by players) instead of one mixed list. Check the number font is still readable at small sizes and in German. The section headings and any new labels go in `src/text/en.ts` and `de.ts`.

#### Move the privacy page to Markdown

**Ref:** R87
**Type:** improvement
**Depends:** —
**Why** — The privacy text is long and is kept as strings in `src/text/en.ts` and `de.ts`, which makes it hard to read and edit as a whole. Markdown would let the text be read, reviewed and changed as prose, like the README.
**Notes:** Open questions: how the German version is kept in step with the English one (today the build fails if a translation is missing, and a Markdown file would need its own check); whether the page keeps its headings, links and the wording tied to features such as Popular decks and likes; and how the Markdown is turned into the page, using the same build step as the other pages in `scripts/pageHtml.ts`. Check the wording on what the browser saves and what the server stores against the code at the same time.

### Platform

#### Consider IndexedDB for game records

**Ref:** R84
**Type:** limitation
**Depends:** —
**Why** — The browser keeps only the last 200 games in local storage, so older games drop out of history and personal bests can't be checked against them. IndexedDB can hold far more, and reads and writes without blocking the page.
**Notes:** A decision before it is a feature: does keeping games longer matter to players, or is 200 enough? The records are read in many places through the synchronous settings helpers (`src/results/history.ts`, `results.ts`, `stats.ts`, `plays.ts`), so moving them means async reads and a one-time copy from local storage. Existing saved records must survive the move, and the privacy page's list of what the browser saves would stay the same, since the data is the same.

#### Audit test relevance and value

**Ref:** R88
**Type:** cleanup
**Depends:** —
**Why** — The suite has over 400 tests and takes about half a minute, and some tests check exact wording or repeat what another test already covers. Tests that break on harmless changes slow every change down, and tests that protect nothing give false confidence.
**Notes:** Go through each test file and ask what it protects and whether another test already does. Look for tests that only match text, duplicate checks across the site and server, and tests that would still pass if the feature broke. Remove or merge the weak ones and keep the ones that catch real bugs, such as the scoring, deck ID and counting rules. Record what was removed and why, so the reasons stay visible.

---

## Backlog rules

### Scoring and order

Items are grouped by primary domain, with one table per domain covering every item type.

- **Score**: (value points × 2) + effort points + 1 for each open item that lists this one under Depends + 20 if Now is set. Higher goes first.
- **Ref**: a permanent ID such as `R12`, assigned in the order items were added. Never renumber or reuse one.
- **Type**: feature | improvement | bug | cleanup | known issue | limitation
- **Effort**: S = single turn (5), M = full session (3), L = a few sessions (1), XL = too big to start; split it first (0)
- **Value**: H = high user impact (5), M = moderate (3), L = polish / upkeep (1)
- **Depends**: Ref(s) of other open backlog items that must ship first, or `—`. An item with anything here is blocked.
- **Now**: a short reason the item can't wait, such as `security`, `broken`, or `due 2027-01-15`; otherwise `—`. If a Now item is blocked, the items blocking it become Now too (`blocks R12`).
- **Sort rule**: score (high→low), then effort (S→XL), then value (H→L), then number of dependencies (fewest first). Applied within each domain table.
- **Next up**: the first five unblocked items across all domains, by the same sort rule.
- **Large items**: L items can be started as they are. Split an XL item into S, M, and L items before starting it, so each piece gets its own score.

After editing by hand, run `/refresh-backlog` to update scores, order, and Next up.

### Shipping a backlog item

1. Branch off `main` named for the target version (`vX.Y.Z`). Never commit directly to `main`.
2. Move the entry to CHANGELOG.md with a version block (date, classification, user-facing summary). Remove it from here.
3. Update docs where reality changed (README, CONTRIBUTING, etc.).
4. Pick the version by semver: feature → minor; bug / improvement / cleanup → patch; breaking → major.
5. Bump the version in whichever location CLAUDE.md documents under `## Version tracking`.
6. Run the build as the correctness gate.
7. Commit and push the branch, then open a PR with `gh pr create`.
