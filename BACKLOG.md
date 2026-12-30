# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 11 | R82 | [Like any deck, and find popular ones by game type](#like-any-deck-and-find-popular-ones-by-game-type) | Gameplay | L | H | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R82 | [Like any deck, and find popular ones by game type](#like-any-deck-and-find-popular-ones-by-game-type) | feature | L | H | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | limitation | M | M | — | — |

### Platform

No open items.

---

## 📝 Open

### Number engine

### Gameplay

#### Like any deck, and find popular ones by game type

**Ref:** R82
**Type:** feature
**Depends:** —
**Why** — After a good Time Attack, Practice or Endless game, a player could like its deck, so others find it under Popular decks, play the same numbers and like it too. Today only decks someone built and published are there, so there's little to discover.
**Notes:** Asked for by Chad (December 2026). Builds on daily likes, `src/decks/LikeDeck.tsx` and `server/DecksObject.ts`.

- **Generated decks, in any mode:** someone who has played one can like it, which lists it. Its ID is only a random seed, so it says nothing about the player. No maker can take it down, so drop it when its likes are back at zero.
- **Built decks:** the ID contains the numbers someone typed, up to 12 digits each, which could be a phone number or a birthday. A friend's like must not list one: only its maker's Publish does. Decided by Chad (December 2026). Offer Publish beside Share, so makers know about it.
- **Popular decks:** filter by game type (Daily, Practice, Time Attack, Endless, built decks), and choose today, this week or all time. This needs likes stored per day, because there is only a total now. Keep only daily totals, nothing about who liked.
- **Before building:** update the privacy page, the usage counter's rule in CLAUDE.md and the comments in `publishing.ts`, which all say that other decks' IDs never reach the server. Decide how someone who already saw the numbers in a race or replay counts. Limit how many decks one visitor can list, so nobody floods the page.

### Interface

#### Decide on a German Impressum (legal notice)

**Ref:** R54
**Type:** limitation
**Depends:** —
**Why** — German law requires many business websites to have a legal notice (Impressum) with a postal address and a quick way to reach the publisher. The pages under `/de/` are clearly aimed at Germany, so the site may need one, and a missing one can lead to a formal legal warning.
**Notes:** A decision before it is a feature: does the site need one, given that the publisher is a US company? That needs legal advice, and an address Chad is willing to publish. If yes, it's a page at `/de/impressum`, linked from the footer on German pages, with its title and description under `pages` in `src/text/de.ts` and its address in `src/pages/address.ts`, `netlify.toml` and `public/sitemap.xml`. The postal address must be one where legal mail arrives, so a PO box isn't enough, and it must not be published without asking Chad. Check the privacy page's wording on the contact address at the same time.


### Platform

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
