# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 20 | R1 | [Scaffold static frontend](#scaffold-static-frontend) | Platform | S | H | — |

---

## 🧭 By domain

### Number engine

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 17 | R2 | [Number-to-word generator for German and English](#number-to-word-generator-for-german-and-english) | feature | M | H | R1 | — |
| 17 | R17 | [Seeded decks with challenge and deck IDs](#seeded-decks-with-challenge-and-deck-ids) | feature | M | H | R2 | — |
| 5 | R12 | [French and Danish hardcore rulesets](#french-and-danish-hardcore-rulesets) | feature | M | L | R2 | — |

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 22 | R3 | [Core round loop with validation and scoring](#core-round-loop-with-validation-and-scoring) | feature | M | H | R1, R2, R17 | — |
| 16 | R18 | [Share a challenge or deck by link](#share-a-challenge-or-deck-by-link) | feature | S | H | R3, R17 | — |
| 15 | R6 | [Time Attack mode](#time-attack-mode) | feature | S | H | R3, R4 | — |
| 14 | R5 | [Studio Duel against a bot](#studio-duel-against-a-bot) | feature | M | H | R3, R4 | — |
| 11 | R7 | [Endless Escalation mode](#endless-escalation-mode) | feature | S | M | R3, R4 | — |
| 9 | R19 | [Build a deck while playing](#build-a-deck-while-playing) | feature | M | M | R18 | — |
| 5 | R15 | [Audio-only mode with text-to-speech](#audio-only-mode-with-text-to-speech) | feature | M | L | R2, R3, R4 | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 22 | R4 | [Studio keypad and keyboard input](#studio-keypad-and-keyboard-input) | feature | S | H | R1 | — |
| 11 | R20 | [About page](#about-page) | feature | S | M | R1 | — |
| 11 | R9 | [Audio cues](#audio-cues) | feature | S | M | R3, R4 | — |
| 9 | R8 | [Studio broadcast visual design](#studio-broadcast-visual-design) | feature | M | M | R3, R4 | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | R1 | [Scaffold static frontend](#scaffold-static-frontend) | feature | S | H | — | — |
| 15 | R11 | [Deploy to numdeco.de](#deploy-to-numdecode) | feature | S | H | R1 | — |
| 11 | R10 | [Personal bests and stats](#personal-bests-and-stats) | feature | S | M | R3 | — |
| 10 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | feature | M | M | R17 | — |
| 9 | R16 | [Synced online duels](#synced-online-duels) | feature | M | M | R5, R13 | — |
| 7 | R14 | [Daily deck with global leaderboard](#daily-deck-with-global-leaderboard) | feature | L | M | R3, R4, R17 | — |

---

## 📝 Open

### Number engine

#### Number-to-word generator for German and English

**Ref:** R2
**Type:** feature
**Depends:** R1
**Why** — Every mode depends on correct spelled-out prompts, and a wrong prompt makes a correct answer lose the round.
**Notes:** Deterministic, 0 to 999,999,999,999. Flags: `flipTensAndOnes`, `removeSpacesUnderMillion`, `language`. Covers three rulesets: German (Authentic), English (German Rules) and English (Standard). Test cases from the spec: `sechshundertvierundfünfzigtausenddreihunderteinundzwanzig` = 654321, `fourandeightythousandninehundredtwoandthirty` = 84932, `sevenhundredsixteenthousandfourhundredeight` = 716408. Also test eins/ein/eine, Million/Millionen and Milliarde/Milliarden. Open question: does English (Standard) keep spaces around million and billion?

#### Seeded decks with challenge and deck IDs

**Ref:** R17
**Type:** feature
**Depends:** R2
**Why** — Players can only compete on equal terms, live or at different times, if the same challenges can be recreated exactly.
**Notes:** See Terminology in the README. Every game plays from a deck, including random ones, so any game can be shared afterwards. A generated deck's ID holds its seed, ruleset, difficulty settings and a generator version, so later generator changes don't alter old decks. A hand-picked deck has no seed, so its ID must hold the list of challenges (or point to a stored copy once there is a backend). A challenge ID holds the number and ruleset. IDs should not show the answer in plain sight, though without a backend they can be decoded. Use a seeded random generator, not `Math.random()`.

#### French and Danish hardcore rulesets

**Ref:** R12
**Type:** feature
**Depends:** R2
**Why** — Base-20 counting gives experienced players a harder test.
**Notes:** Example: `quatre-vingt-dix-neuf` = 99. The spec's `language` flag lists only `de`, `en` and `fr`, so Danish needs adding. Danish also flips tens and ones.

### Gameplay

#### Core round loop with validation and scoring

**Ref:** R3
**Type:** feature
**Depends:** R1, R2, R17
**Why** — This is the playable core that every mode builds on: show a number, take digits, judge the answer, start the next round.
**Notes:** Take challenges from a deck (R17) rather than generating numbers inside the loop. Submit with Enter, or auto-submit in rapid-fire mode. Points come from speed and streak. Wrong-answer handling should be configurable: Studio loses the round, while Practice / Arcade highlights the error and applies a penalty. Open questions: the scoring formula, the penalty size, and whether Practice is its own mode (the spec mentions it but does not list it under Play Modes).

#### Share a challenge or deck by link

**Ref:** R18
**Type:** feature
**Depends:** R3, R17
**Why** — "You have to try this one" links let friends compete without being online together, and bring in new players.
**Notes:** Share one challenge or a whole deck from the results screen; opening the link starts it with the same ruleset. Works without a backend. Open question: should the link also carry the sender's result to beat? It would be easy to fake.

#### Build a deck while playing

**Ref:** R19
**Type:** feature
**Depends:** R18
**Why** — Players can collect the best numbers they come across and turn them into a deck for others.
**Notes:** Add a challenge to a deck after answering it, then name, reorder, remove and share. Store decks in `localStorage`. Open questions: can a deck mix rulesets, how large can it get before its link is too long, and can players type in their own numbers?

#### Studio Duel against a bot

**Ref:** R5
**Type:** feature
**Depends:** R3, R4
**Why** — This is the signature mode, matching the Schlag den Star rules.
**Notes:** Best-of-7 or best-of-11. The first correct submission wins the point; a wrong one gives it to the opponent. The bot needs tunable speed and error rate. Open question: does 1v1 also mean two players on one device before online play exists?

#### Time Attack mode

**Ref:** R6
**Type:** feature
**Depends:** R3, R4
**Why** — Gives solo players a short, replayable score chase.
**Notes:** 60s and 90s variants; solve as many numbers as possible before time runs out.

#### Endless Escalation mode

**Ref:** R7
**Type:** feature
**Depends:** R3, R4
**Why** — Eases new players in with short numbers and keeps strong players challenged.
**Notes:** Starts at 4 digits and grows with the streak into the millions and billions. For a shared seed to give everyone the same numbers, length must depend on position in the deck, not on each player's speed. Open questions: how fast it grows, and what ends a run.

#### Audio-only mode with text-to-speech

**Ref:** R15
**Type:** feature
**Depends:** R2, R3, R4
**Why** — Hearing the number instead of reading it tests a different skill.
**Notes:** The browser Speech Synthesis API avoids a backend, but voices vary by device. It may mispronounce the flipped English words, so test that first.

### Interface

#### Studio keypad and keyboard input

**Ref:** R4
**Type:** feature
**Depends:** R1
**Why** — Players need fast entry on both touch and desktop, and the strict input rules create the show's tension.
**Notes:** On-screen keypad plus `0-9`, `Enter` and `Escape` (Clear). Show the raw digit string with no separators. In Studio mode Clear wipes the whole entry and Backspace does nothing. Open question: is Backspace allowed in the other modes?

#### Studio broadcast visual design

**Ref:** R8
**Type:** feature
**Depends:** R3, R4
**Why** — The high-pressure TV studio look sets the game apart from a plain typing test.
**Notes:** High contrast, large crisp type and a countdown timer bar. Very long words must stay readable on phones without inserting misleading breaks. The arcade-style `logo.svg`, `favicon.svg` and `og-image.svg` in the repo are possible inspiration only, not a chosen direction. Many social sites don't accept SVG previews, so the final share image needs a PNG version.

#### About page

**Ref:** R20
**Type:** feature
**Depends:** R1
**Why** — Newcomers may not know the show or why German numbers read "backwards", so the game can seem confusing at first.
**Notes:** Two parts. The story: Chad watched Schlag den Star, was confused by the Zahlen schreiben game, and built this. The lesson: how German numbers are formed, such as `einundzwanzig` being "one-and-twenty", written as one word under a million. Chad should supply or approve the personal story. Open questions: should it be in English, German or both, and should it say the site is unofficial and not connected to the show?

#### Audio cues

**Ref:** R9
**Type:** feature
**Depends:** R3, R4
**Why** — Sound gives instant feedback while the player's eyes stay on the number.
**Notes:** Distinct sounds for keypresses, buzzer lock-ins and round wins. Include a mute control; browsers block audio until the first user interaction.

### Platform

#### Scaffold static frontend

**Ref:** R1
**Type:** feature
**Depends:** —
**Why** — Nothing else can be built or played until there is a page to run.
**Notes:** Vanilla HTML/CSS/JS or a light Vite + React/TS SPA; the choice is still open. No backend is needed for single-player.

#### Personal bests and stats

**Ref:** R10
**Type:** feature
**Depends:** R3
**Why** — Saved records give players a reason to come back.
**Notes:** Use `localStorage` for best times, accuracy and high scores per mode. Records should probably be separate per ruleset too, since difficulty differs.

#### Deploy to numdeco.de

**Ref:** R11
**Type:** feature
**Depends:** R1
**Why** — The game has to be online for anyone to play it.
**Notes:** Azure Static Web Apps or Netlify; not decided yet. Includes DNS and HTTPS for the domain.

#### Multiplayer server with lobbies

**Ref:** R13
**Type:** feature
**Depends:** R17
**Why** — Players need a way to find each other before they can race online.
**Notes:** First half of real-time multiplayer; synced duels (R16) are the second. A WebSocket server where a player creates a lobby, shares its link, and picks a deck by ID. This is the project's first backend, so it also needs hosting. Handle players leaving and reconnecting.

#### Synced online duels

**Ref:** R16
**Type:** feature
**Depends:** R5, R13
**Why** — Racing a real person is the closest match to the TV game.
**Notes:** Second half of real-time multiplayer. Both players get the same deck and see each prompt at the same moment. The server decides who answered first, allowing for network delay, and applies the Studio Duel rules from R5.

#### Daily deck with global leaderboard

**Ref:** R14
**Type:** feature
**Depends:** R3, R4, R17
**Why** — A shared daily puzzle gives players a routine and a way to compare scores.
**Notes:** Use the date as the deck's seed so everyone gets the same challenges. The leaderboard needs a backend and protection against faked scores; the daily deck could ship first without it.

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
