# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 16 | R24 | [Daily deck](#daily-deck) | Gameplay | S | H | — |
| 14 | R5 | [Duel against a bot](#duel-against-a-bot) | Gameplay | M | H | — |
| 12 | R26 | [Log completed games on the device](#log-completed-games-on-the-device) | Platform | S | M | — |
| 11 | R7 | [Endless mode](#endless-mode) | Gameplay | S | M | — |
| 11 | R9 | [Audio cues](#audio-cues) | Interface | S | M | — |

---

## 🧭 By domain

### Number engine

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | R12 | [French and Danish hardcore rulesets](#french-and-danish-hardcore-rulesets) | feature | M | L | — | — |

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 16 | R24 | [Daily deck](#daily-deck) | feature | S | H | — | — |
| 14 | R5 | [Duel against a bot](#duel-against-a-bot) | feature | M | H | — | — |
| 11 | R7 | [Endless mode](#endless-mode) | feature | S | M | — | — |
| 11 | R25 | [Show the run as a pattern in share text](#show-the-run-as-a-pattern-in-share-text) | improvement | S | M | — | — |
| 9 | R19 | [Build a deck while playing](#build-a-deck-while-playing) | feature | M | M | — | — |
| 5 | R15 | [Audio-only mode with text-to-speech](#audio-only-mode-with-text-to-speech) | feature | M | L | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R9 | [Audio cues](#audio-cues) | feature | S | M | — | — |
| 11 | R20 | [About page](#about-page) | feature | S | M | — | — |
| 11 | R21 | [Translate the interface](#translate-the-interface) | feature | S | M | — | — |
| 7 | R23 | [Show the version in the footer](#show-the-version-in-the-footer) | feature | S | L | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | R26 | [Log completed games on the device](#log-completed-games-on-the-device) | feature | S | M | — | — |
| 11 | R10 | [Personal bests and stats](#personal-bests-and-stats) | feature | S | M | R26 | — |
| 10 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | feature | M | M | — | — |
| 9 | R16 | [Synced online duels](#synced-online-duels) | feature | M | M | R5, R13 | — |
| 7 | R14 | [Global leaderboard for the daily deck](#global-leaderboard-for-the-daily-deck) | feature | L | M | R24 | — |

---

## 📝 Open

### Number engine

#### French and Danish hardcore rulesets

**Ref:** R12
**Type:** feature
**Depends:** —
**Why** — Base-20 counting gives experienced players a harder test.
**Notes:** Example: `quatre-vingt-dix-neuf` = 99. The spec's `language` flag lists only `de`, `en` and `fr`, so Danish needs adding. Danish also flips tens and ones.

### Gameplay

#### Build a deck while playing

**Ref:** R19
**Type:** feature
**Depends:** —
**Why** — Players can collect the best numbers they come across and turn them into a deck for others.
**Notes:** Add a challenge to a deck after answering it, then name, reorder, remove and share. Store decks in `localStorage`. Open questions: can a deck mix rulesets, how large can it get before its link is too long, and can players type in their own numbers?

#### Duel against a bot

**Ref:** R5
**Type:** feature
**Depends:** —
**Why** — This is the signature mode, matching the Schlag den Star rules.
**Notes:** Best-of-7 or best-of-11. The first correct submission wins the point; a wrong one gives it to the opponent. The bot needs tunable speed and error rate. Open question: does 1v1 also mean two players on one device before online play exists?

#### Daily deck

**Ref:** R24
**Type:** feature
**Depends:** —
**Why** — One shared deck a day gives players a reason to come back and something to compare.
**Notes:** Use the date as the seed, so everyone gets the same numbers with no server. Add a Daily button to the start screen. Open questions: does each language get its own daily deck, does the day change at midnight local time or at one time for everyone, and does only the first try count?

#### Show the run as a pattern in share text

**Ref:** R25
**Type:** improvement
**Depends:** —
**Why** — A pattern shows how a run went at a glance, without giving away any numbers, and makes the link more tempting to open.
**Notes:** One symbol per number, for example 🟩 fast and right first time, 🟨 right first time but slow, 🟥 needed another try. Add the mode, score and link. The game must start recording each round's time and wrong answers, which it does not keep today. Long Time Attack runs need wrapping. Copying on desktop currently copies only the link, so it should copy the whole text.

#### Endless mode

**Ref:** R7
**Type:** feature
**Depends:** —
**Why** — Eases new players in with short numbers and keeps strong players challenged.
**Notes:** Starts at 4 digits and grows with the streak into the millions and billions. For a shared seed to give everyone the same numbers, length must depend on position in the deck, not on each player's speed. Open questions: how fast it grows, and what ends a run.

#### Audio-only mode with text-to-speech

**Ref:** R15
**Type:** feature
**Depends:** —
**Why** — Hearing the number instead of reading it tests a different skill.
**Notes:** The browser Speech Synthesis API avoids a backend, but voices vary by device. It may mispronounce the flipped English words, so test that first.

### Interface

#### Show the version in the footer

**Ref:** R23
**Type:** feature
**Depends:** —
**Why** — Players reporting a problem or comparing a shared score need to know which release they played.
**Notes:** Show the version from CHANGELOG.md (or package.json) in a small footer. Keep it quiet so it doesn't compete with the game. Build it in at build time, so it can't drift from the released version.

#### Translate the interface

**Ref:** R21
**Type:** feature
**Depends:** —
**Why** — German speakers can play with German numbers, but the buttons and messages around them are still in English.
**Notes:** Start with German. Covers visible text such as "Clear", "Enter" and "Try again", plus the labels read by screen readers, and the page's `lang` attribute. Keep all text in one place per language so later features add to it. The language dropdown currently changes only the numbers. Open question: should the interface follow that dropdown, or have its own setting? Following it would mean English speakers who practise German numbers also get German buttons.

#### About page

**Ref:** R20
**Type:** feature
**Depends:** —
**Why** — Newcomers may not know the show or why German numbers read "backwards", so the game can seem confusing at first.
**Notes:** Two parts. The story: Chad watched Schlag den Star, was confused by the Zahlen schreiben game, and built this. The lesson: how German numbers are formed, such as `einundzwanzig` being "one-and-twenty", written as one word under a million. Chad should supply or approve the personal story. Open questions: should it be in English, German or both, and should it say the site is unofficial and not connected to the show?

#### Audio cues

**Ref:** R9
**Type:** feature
**Depends:** —
**Why** — Sound gives instant feedback while the player's eyes stay on the number.
**Notes:** Distinct sounds for keypresses, buzzer lock-ins and round wins. Include a mute control; browsers block audio until the first user interaction.

### Platform

#### Log completed games on the device

**Ref:** R26
**Type:** feature
**Depends:** —
**Why** — A history of finished games lets players replay or share an old one, and gives stats and personal bests something to work from.
**Notes:** Start with `localStorage`. For each finished game, save the deck ID (which includes the seed), mode, score, accuracy, time and date. Hand-picked decks have no seed, so log the deck ID for every game. Set a limit on entries, and include a format version so the log can move to a server later. Open question: should there be a history screen now, or only the saved data?

#### Personal bests and stats

**Ref:** R10
**Type:** feature
**Depends:** R26
**Why** — Saved records give players a reason to come back.
**Notes:** Use `localStorage` for best times, accuracy and high scores per mode. Records should probably be separate per ruleset too, since difficulty differs.

#### Multiplayer server with lobbies

**Ref:** R13
**Type:** feature
**Depends:** —
**Why** — Players need a way to find each other before they can race online.
**Notes:** First half of real-time multiplayer; synced duels (R16) are the second. A WebSocket server where a player creates a lobby, shares its link, and picks a deck by ID. This is the project's first backend, so it also needs hosting. Handle players leaving and reconnecting.

#### Synced online duels

**Ref:** R16
**Type:** feature
**Depends:** R5, R13
**Why** — Racing a real person is the closest match to the TV game.
**Notes:** Second half of real-time multiplayer. Both players get the same deck and see each prompt at the same moment. The server decides who answered first, allowing for network delay, and applies the Duel rules from R5.

#### Global leaderboard for the daily deck

**Ref:** R14
**Type:** feature
**Depends:** R24
**Why** — Players want to see how they did against everyone, not only the people they share with.
**Notes:** Needs a backend, a way to name players, and protection against faked scores, for example by checking the submitted run against the deck.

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
