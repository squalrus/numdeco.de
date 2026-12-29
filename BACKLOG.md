# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 12 | R56 | [Lobby and Race](#lobby-and-race) | Platform | L | H | — |
| 10 | R35 | [Simple usage counter](#simple-usage-counter) | Platform | M | M | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

No open items.

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | feature | M | M | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | R56 | [Lobby and Race](#lobby-and-race) | feature | L | H | — | — |
| 11 | R13 | [Invite-only online duels](#invite-only-online-duels) | feature | L | H | R56 | — |
| 10 | R35 | [Simple usage counter](#simple-usage-counter) | feature | M | M | — | — |
| 7 | R55 | [Save counts and popular decks](#save-counts-and-popular-decks) | feature | L | M | R35 | — |

---

## 📝 Open

### Number engine

### Gameplay

### Interface

#### Decide on a German Impressum (legal notice)

**Ref:** R54
**Type:** feature
**Depends:** —
**Why** — German law requires many business websites to have a legal notice (Impressum) with a postal address and a quick way to reach the publisher. The pages under `/de/` are clearly aimed at Germany, so the site may need one, and a missing one can lead to a formal legal warning.
**Notes:** A decision before it is a feature: does the site need one, given that the publisher is a US company? That needs legal advice, and an address Chad is willing to publish. If yes, it's a page at `/de/impressum`, linked from the footer on German pages, with its title and description under `pages` in `src/text/de.ts` and its address in `src/pages/address.ts`, `netlify.toml` and `public/sitemap.xml`. The postal address must be one where legal mail arrives, so a PO box isn't enough, and it must not be published without asking Chad. Check the privacy page's wording on the contact address at the same time.

### Platform

#### Lobby and Race

**Ref:** R56
**Type:** feature
**Depends:** —
**Why** — Playing against other people is the heart of the game. A race lets any number of friends play the same deck at the same time, and it proves the lobby works before duels need split-second judging.
**Notes:** Split from R13 in December 2026.

- **Lobby:** invitation only. A host creates it and shares its 4-character code, and friends join with a display name. No matchmaking and no list of open lobbies, because strangers who cheat would spoil it. Two or more players, with no limit in the rules, only an adjustable safety cap of about 50. A player who loses the connection or reloads can rejoin and carry on.
- **Spectators:** anyone can join to watch instead of playing. A spectator's screen is made for a TV at a party: a large leaderboard with more players and more detail, such as every player's pattern. The host can be a spectator too, so the computer at the TV can run the game.
- **Race:** the host picks any deck and its game mode. Everyone starts together and plays at their own pace, as they would alone. A live leaderboard shows each player's score, progress and pattern (■ ◧ □); with many players, it shows the top few and your own row. The highest score wins: once everyone finishes in Practice and with hand-picked and daily decks, after the shared 90 seconds in Time Attack, and once everyone's time has run out in Endless.
- **Fairness:** a new deck is the default, and players who have already played the chosen one are marked. A race counts as the recorded first try, like a solo game.
- **Server:** a Cloudflare Worker in this repo with one Durable Object per lobby, which players reach by WebSocket. It runs the rules in `src/game/game.ts` itself to check scores. Use WebSocket hibernation, so waiting lobbies cost nothing, and `partysocket` for reconnecting. Its address ends in `.numdecode.workers.dev`; decide before launch whether to use a custom domain instead, which needs `numdeco.de` to be active in Cloudflare. The site stays on Netlify. The two deploy separately, so they need a version check. Netlify Server was considered, but it loses games in memory when it deploys and can't promise that a lobby's players reach the same instance.
- **Privacy:** no accounts, and names are deleted with the lobby. Add Cloudflare and display names to the privacy page.

#### Invite-only online duels

**Ref:** R13
**Type:** feature
**Depends:** R56
**Why** — Racing friends to each number is the closest match to the TV show.
**Notes:** A game mode in the lobby from R56, for two or more players. Everyone sees each prompt at the same moment.

- **Points:** the first right answer wins the point. A wrong answer puts that player out for that number, and if only one player is left, they get the point. With two players, that is exactly the rule in Schlag den Star. If nobody answers in time, nobody scores.
- **Between numbers:** a short pause shows who won the point and how fast, then the next number starts by itself.
- **Length:** the host sets "First to N points" before the start. With two players, first to 4 is a best-of-7 and first to 6 a best-of-11.
- **Fair timing:** the server decides who was first, allowing for each player's network delay. Send each number only when its round starts, so nobody can look ahead.

#### Simple usage counter

**Ref:** R35
**Type:** feature
**Depends:** —
**Why** — Knowing which modes, rulesets and features people use would show what to build next, and whether the intro helps.
**Notes:** Our own counter, in the same Cloudflare Worker as the lobbies (R56), with the totals in its built-in SQLite storage. It does not have to wait for R56: whichever ships first sets up the Worker. Count only what the answer needs: game started (mode and ruleset), daily deck started, intro finished. The server adds one to that day's total. Never send the numbers, scores or share-link IDs. No cookies, and store no visitor IDs or IP addresses, so it very likely needs no consent banner; check that before release. This means unique and returning visitors can't be counted. Limit fake traffic. Count only the live site, not previews. Google Analytics was tried and dropped in December 2026: in the EU it needs an opt-in banner, which would greet every new player and still miss everyone who declines. GoatCounter and Umami are the fallbacks. Describe it, and Cloudflare, on the privacy page (`/privacy`).

#### Save counts and popular decks

**Ref:** R55
**Type:** feature
**Depends:** R35
**Why** — Someone who builds a deck would like to know that others saved and finished it, and players would like to find good decks to play.
**Notes:** Builds on saving decks in the browser (R19) and the Cloudflare Worker and storage from R35. Suggested order: first count per deck and show the counts on it, then a list of popular decks. The server keeps three totals per deck ID: first tries started, first tries completed, and saves. Saves and completions decide which decks are popular. It stores no individual runs, scores or player IDs, so no accounts are needed. The ID already contains all the deck's numbers. The browser knows whether a try is the first and whether the deck is saved, so it reports each only once, and removing a saved deck takes its save back. For now, the popular list is opt-in: it shows only decks their maker chose to publish, since a deck sent to one friend isn't meant for everyone. Chad is still thinking about this, so confirm it first. Open question: should decks that aren't published be counted at all? Counts can be faked, so limit repeats, and don't rank players or scores: the global leaderboard was dropped in December 2026 because cheaters would spoil it. Keep names out of public lists, or they need moderating. The privacy page now says decks and scores stay in the browser, so update it.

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
