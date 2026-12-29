# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 14 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | Platform | M | H | — |
| 11 | R9 | [Audio cues](#audio-cues) | Interface | S | M | — |
| 11 | R21 | [Translate the interface](#translate-the-interface) | Interface | S | M | — |
| 11 | R34 | [Auto-select language from browser settings](#auto-select-language-from-browser-settings) | Interface | S | M | — |
| 11 | R49 | [Mixed lengths and more zeros in every mode](#mixed-lengths-and-more-zeros-in-every-mode) | Gameplay | S | M | — |

---

## 🧭 By domain

### Number engine

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | R33 | [Decide whether to keep English (Standard)](#decide-whether-to-keep-english-standard) | cleanup | S | L | — | — |
| 7 | R37 | [Plugin-style languages for contributors](#plugin-style-languages-for-contributors) | feature | L | M | — | — |
| 5 | R12 | [French and Danish hardcore rulesets](#french-and-danish-hardcore-rulesets) | feature | M | L | — | — |

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R49 | [Mixed lengths and more zeros in every mode](#mixed-lengths-and-more-zeros-in-every-mode) | improvement | S | M | — | — |
| 9 | R19 | [Build a deck while playing](#build-a-deck-while-playing) | feature | M | M | — | — |
| 7 | R47 | [Shuffle the numbers in replays](#shuffle-the-numbers-in-replays) | improvement | S | L | — | — |
| 5 | R5 | [Duel against a bot](#duel-against-a-bot) | feature | M | L | — | — |
| 5 | R15 | [Audio-only mode with text-to-speech](#audio-only-mode-with-text-to-speech) | feature | M | L | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R9 | [Audio cues](#audio-cues) | feature | S | M | — | — |
| 11 | R21 | [Translate the interface](#translate-the-interface) | feature | S | M | — | — |
| 11 | R34 | [Auto-select language from browser settings](#auto-select-language-from-browser-settings) | feature | S | M | — | — |
| 9 | R28 | [Improve copy and SEO content](#improve-copy-and-seo-content) | improvement | M | M | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 14 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | feature | M | H | — | — |
| 13 | R16 | [Synced online duels](#synced-online-duels) | feature | M | H | R13 | — |
| 7 | R14 | [Global leaderboard for the daily deck](#global-leaderboard-for-the-daily-deck) | feature | L | M | — | — |
| 5 | R35 | [Google Analytics](#google-analytics) | feature | M | L | — | — |

---

## 📝 Open

### Number engine

#### French and Danish hardcore rulesets

**Ref:** R12
**Type:** feature
**Depends:** —
**Why** — Base-20 counting gives experienced players a harder test.
**Notes:** Comes after English and German are in good shape. Example: `quatre-vingt-dix-neuf` = 99. The spec's `language` flag lists only `de`, `en` and `fr`, so Danish needs adding. Danish also flips tens and ones.

#### Decide whether to keep English (Standard)

**Ref:** R33
**Type:** cleanup
**Depends:** —
**Why** — Standard English has no swapped tens and ones, so it skips the twist the game is built on. Dropping it would leave one English choice and a simpler language picker.
**Notes:** Under review; it stays available until Chad decides. If it goes, remove it from the picker and the README, and move players who saved it to English (German Rules). Its code in `src/decks/ids.ts` must never be reused for another ruleset. Links that use it can simply stop working if the site hasn't been shared yet; otherwise keep the ruleset readable but hidden from the picker. The intro doesn't use this ruleset, but one of its tests does (`src/intro/Intro.test.tsx`).

#### Plugin-style languages for contributors

**Ref:** R37
**Type:** feature
**Depends:** —
**Why** — Each language's words and rules are now written into the number code, so a new language means changing the core game. If each language were a self-contained file, other people could add or correct one without touching the rest.
**Notes:** Today the vocabulary lives in `VOCABULARY` and the rules in `RULESETS` in `src/numbers/numberToWords.ts`. Idea: one file per language, holding its words, its rules, its examples and its tests, registered in one place. Contributors add a folder and a test runs for it. Open questions: where a language's display name and help text live (R21 also needs them), how a test checks a new language (for example, every example in its file must match the number engine), and how to review a contribution from someone who doesn't read code. English (German Rules) and German stay the two main languages, maintained in the project; contributed languages are listed after them. The current `RulesetId` codes in `src/decks/ids.ts` must never change. A new language gets a new code. Links that use an existing language keep working.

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
**Why** — Lets someone play a duel when nobody else is around. Low priority: playing against other people matters more.
**Notes:** Uses the duel rules from R16. The bot needs tunable speed and error rate. Open question: does 1v1 also mean two players on one device before online play exists?

#### Audio-only mode with text-to-speech

**Ref:** R15
**Type:** feature
**Depends:** —
**Why** — Hearing the number instead of reading it tests a different skill.
**Notes:** The browser Speech Synthesis API avoids a backend, but voices vary by device. It may mispronounce the flipped English words, so test that first.

#### Shuffle the numbers in replays

**Ref:** R47
**Type:** improvement
**Depends:** —
**Why** — Replaying a deck in the same order lets players remember what comes next, so it stops being practice.
**Notes:** Only replays are shuffled. The first try keeps the same order for everyone, so recorded scores stay comparable. Shuffle numbers of the same length among themselves, so they still get longer during the game. Time Attack never runs out of numbers, so shuffle within each group of the same length. Open question: always shuffle, or offer it as a choice?

#### Mixed lengths and more zeros in every mode

**Ref:** R49
**Type:** improvement
**Depends:** —
**Why** — In Practice, Time Attack and the daily deck, players always know how long the next number will be. Endless mixes lengths and adds more zeros as it goes on, which is less predictable and harder.
**Notes:** Endless already does this with deck version 2 (`mixedValue` in `src/decks/deck.ts`), so the other modes mostly need `version: 2` in `src/game/modes.ts` and `src/daily/daily.ts`. As of 2026-12-28 no links have been shared, so the existing deck codes in `src/decks/ids.ts` can change their meaning. If that's no longer true when this starts, add new codes and keep the old ones. Past daily decks would get new numbers while keeping their recorded scores, so either accept that or switch from a set date. Personal bests may need resetting, since the difficulty changes. Version 2 was tuned for 4 to 12 digits; check that it feels right for 3 to 7.

### Interface

#### Translate the interface

**Ref:** R21
**Type:** feature
**Depends:** —
**Why** — German speakers can play with German numbers, but the buttons and messages around them are still in English.
**Notes:** English is the original and stays the default; German is the first translation, and others come later. New text is written in English first. Covers visible text such as "Clear", "Enter" and "Try again", plus the labels read by screen readers, and the page's `lang` attribute. Keep all text in one place per language so later features add to it. The language dropdown currently changes only the numbers. Open question: should the interface follow that dropdown, or have its own setting? Following it would mean English speakers who practise German numbers also get German buttons.

#### Audio cues

**Ref:** R9
**Type:** feature
**Depends:** —
**Why** — Sound gives instant feedback while the player's eyes stay on the number.
**Notes:** Distinct sounds for keypresses, buzzer lock-ins and round wins. Include a mute control; browsers block audio until the first user interaction.

#### Auto-select language from browser settings

**Ref:** R34
**Type:** feature
**Depends:** —
**Why** — English speakers already start on the right numbers. German speakers, the second audience, shouldn't have to find the dropdown first.
**Notes:** On a first visit, pick the ruleset from `navigator.languages`: German (`de`) gives German (Authentic), and anything else gives English (German Rules), the default. A visitor who lists English before German gets English. Only use this until the player makes their own choice, which the saved setting already covers. Open question: should the page's interface language follow it too (R21), or only the numbers?

#### Improve copy and SEO content

**Ref:** R28
**Type:** improvement
**Depends:** —
**Why** — Clearer wording helps new players understand the game quickly, and better search metadata helps people find the site.
**Notes:** Review every visible text string for clarity and consistency, using the terms in README.md. For search, check the page title and description, the headings, and the link preview text, so each page says what it is. Keep the copy in one place per language so it lines up with R21 (Translate the interface). Write for English speakers first, including the search terms. Open questions: which English search terms should the site target, and does the About page carry most of the explanation.

### Platform

#### Multiplayer server with lobbies

**Ref:** R13
**Type:** feature
**Depends:** —
**Why** — Players need a way to find each other before they can race online.
**Notes:** First half of real-time multiplayer; synced duels (R16) are the second. A WebSocket server where a player creates a lobby, shares its link, and picks a deck by ID. This is the project's first backend, so it also needs hosting. Handle players leaving and reconnecting.

#### Synced online duels

**Ref:** R16
**Type:** feature
**Depends:** R13
**Why** — Playing against other people is the heart of the game, and racing a real person is the closest match to the TV show.
**Notes:** Second half of real-time multiplayer. Both players get the same deck and see each prompt at the same moment. The server decides who answered first, allowing for network delay. Duel rules, matching Schlag den Star: best-of-7 or best-of-11; the first correct submission wins the point, and a wrong one gives it to the opponent.

#### Global leaderboard for the daily deck

**Ref:** R14
**Type:** feature
**Depends:** —
**Why** — Players want to see how they did against everyone, not only the people they share with.
**Notes:** Needs a backend, a way to name players, and protection against faked scores, for example by checking the submitted run against the deck.

#### Google Analytics

**Ref:** R35
**Type:** feature
**Depends:** —
**Why** — Knowing which modes, rulesets and features people use would show what to build next, and whether the intro helps.
**Notes:** Measure only what the answer needs: mode started, ruleset, intro finished, daily deck played. Never send the numbers, scores or share-link IDs. The main audience is English speakers, but some visitors will be in Germany and elsewhere in the EU, so plan for GDPR: Google Analytics would need an opt-in consent banner before any cookie is set, and the privacy policy must say what's collected. A privacy-friendly alternative, such as a cookieless, self-hosted counter, could avoid the banner altogether. Decide that before adding anything. Open question: is a banner worth building for this alone?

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
