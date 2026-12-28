# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 14 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | Platform | M | H | — |
| 13 | R45 | [One deck ID instead of a visible seed](#one-deck-id-instead-of-a-visible-seed) | Interface | M | H | — |
| 12 | R26 | [Log completed games on the device](#log-completed-games-on-the-device) | Platform | S | M | — |
| 11 | R7 | [Endless mode](#endless-mode) | Gameplay | S | M | — |
| 11 | R9 | [Audio cues](#audio-cues) | Interface | S | M | — |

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
| 11 | R7 | [Endless mode](#endless-mode) | feature | S | M | — | — |
| 9 | R19 | [Build a deck while playing](#build-a-deck-while-playing) | feature | M | M | — | — |
| 7 | R47 | [Shuffle the numbers in replays](#shuffle-the-numbers-in-replays) | improvement | S | L | — | — |
| 5 | R5 | [Duel against a bot](#duel-against-a-bot) | feature | M | L | — | — |
| 5 | R15 | [Audio-only mode with text-to-speech](#audio-only-mode-with-text-to-speech) | feature | M | L | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | R45 | [One deck ID instead of a visible seed](#one-deck-id-instead-of-a-visible-seed) | improvement | M | H | — | — |
| 11 | R9 | [Audio cues](#audio-cues) | feature | S | M | — | — |
| 11 | R21 | [Translate the interface](#translate-the-interface) | feature | S | M | — | — |
| 11 | R34 | [Auto-select language from browser settings](#auto-select-language-from-browser-settings) | feature | S | M | — | — |
| 11 | R42 | [Changelog page linked from the version](#changelog-page-linked-from-the-version) | feature | S | M | — | — |
| 9 | R28 | [Improve copy and SEO content](#improve-copy-and-seo-content) | improvement | M | M | — | — |
| 7 | R46 | [Remove single-number sharing](#remove-single-number-sharing) | cleanup | S | L | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 14 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | feature | M | H | — | — |
| 13 | R16 | [Synced online duels](#synced-online-duels) | feature | M | H | R13 | — |
| 12 | R26 | [Log completed games on the device](#log-completed-games-on-the-device) | feature | S | M | — | — |
| 11 | R10 | [Personal bests and stats](#personal-bests-and-stats) | feature | S | M | R26 | — |
| 7 | R14 | [Global leaderboard for the daily deck](#global-leaderboard-for-the-daily-deck) | feature | L | M | — | — |
| 5 | R27 | [Shorten share links](#shorten-share-links) | improvement | M | L | — | — |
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

#### Shuffle the numbers in replays

**Ref:** R47
**Type:** improvement
**Depends:** —
**Why** — Replaying a deck in the same order lets players remember what comes next, so it stops being practice.
**Notes:** Only replays are shuffled. The first try keeps the same order for everyone, so recorded scores stay comparable. Shuffle numbers of the same length among themselves, so they still get longer during the game. Time Attack never runs out of numbers, so shuffle within each group of the same length. Open question: always shuffle, or offer it as a choice?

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

#### Changelog page linked from the version

**Ref:** R42
**Type:** feature
**Depends:** —
**Why** — Returning players can't see what's new. The version in the footer is the natural place to look, but it doesn't lead anywhere.
**Notes:** Clicking the version in the footer opens `/changelog`: every release, newest first, with its version, date and one short line written for players. Follow the Blockwise project, which keeps a typed list of `{ version, date, summary }` with summaries under 75 characters (`apps/web/src/app/changelog/entries.ts`) and a small page that lists them. CHANGELOG.md keeps the full detail. Add a test that the newest entry matches the latest CHANGELOG.md heading, so a release can't forget its line, and add that step to the shipping instructions in CLAUDE.md. Write entries for the releases so far. The page also needs a route in `src/App.tsx` and a 200 redirect in `netlify.toml`, like `/about`.


#### One deck ID instead of a visible seed

**Ref:** R45
**Type:** improvement
**Depends:** —
**Why** — Players see a seed on screen and a different deck ID in the link, which is confusing. One value that can be copied, pasted and typed in makes sharing a deck simpler.
**Notes:** Replaces the visible seed added in 0.11.0. Decks are still built from a seed, but players never see it.

- **What it holds:** everything needed to play the same game, including the mode, which is a separate part of the link today. The same numbers in another mode or language get another ID.
- **Label:** shows the deck ID and copies the ID itself. The share buttons still copy a full link with the score to beat.
- **"Play a deck":** replaces "Play a seed". It takes an ID or a pasted link, and needs no mode choice.
- **Hand-picked decks:** also have an ID, but it grows with every number, so decide how to show a long one.
- **Daily decks:** a future day's ID is refused until that day, as seeds are now.

Do it together with shorter IDs (R27), so the format changes only once. It's easiest before links are shared widely; after that, old links must keep working. Update the Seed and Deck ID entries in the README's terminology table.


#### Remove single-number sharing

**Ref:** R46
**Type:** cleanup
**Depends:** —
**Why** — Few people would open a link to try just one number. Sharing a whole deck is more fun and keeps the result screen simpler.
**Notes:** Remove "Share one number" from the result screen, along with challenge links and challenge IDs if nothing else needs them. Building your own deck (R19) replaces it, and may want to reuse the list of solved numbers for picking. Decide whether challenge links that were already shared should keep opening. Update the README's sharing section and terminology table.

### Platform

#### Log completed games on the device

**Ref:** R26
**Type:** feature
**Depends:** —
**Why** — A history of finished games lets players replay or share an old one, and gives stats and personal bests something to work from.
**Notes:** The first finished game of each deck and mode is already saved in `localStorage`, up to 200 of them, with the score, time, accuracy and pattern (`src/results/results.ts`). It gives a deck its recorded score. Still missing: keeping every finished game, including replays, with its deck ID so it can be opened again, and a history screen that lists them. The saved data has a format version, so it can grow or move to a server later. The design has a sketch of the history screen and an empty state, "No results yet".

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
**Depends:** R13
**Why** — Playing against other people is the heart of the game, and racing a real person is the closest match to the TV show.
**Notes:** Second half of real-time multiplayer. Both players get the same deck and see each prompt at the same moment. The server decides who answered first, allowing for network delay. Duel rules, matching Schlag den Star: best-of-7 or best-of-11; the first correct submission wins the point, and a wrong one gives it to the opponent.

#### Global leaderboard for the daily deck

**Ref:** R14
**Type:** feature
**Depends:** —
**Why** — Players want to see how they did against everyone, not only the people they share with.
**Notes:** Needs a backend, a way to name players, and protection against faked scores, for example by checking the submitted run against the deck.

#### Shorten share links

**Ref:** R27
**Type:** improvement
**Depends:** —
**Why** — Shorter links look cleaner in a chat and are easier to read out or type.
**Notes:** Wait until it's clear which options links need to carry, then review every variation together and change the format once. As of 2026-12-28 the site hasn't been shared, so the format can change freely, with no support for old links. Best done before sharing it widely; after that, old links would need to keep working.

Links today:

| Link | Example |
| --- | --- |
| Challenge | `/?challenge=c7xeww88p4pa` |
| Deck and mode | `/?deck=g1y5as4y7kkajg&mode=practice` |
| Deck, mode and score to beat | `/?deck=g1y5as4y7kkajg&mode=practice&beat=747` |

`mode` is `practice` or `timeAttack`; a link without it opens Practice. Hand-picked decks use the same deck links with an ID starting with `p`, which grows with each challenge. Add new variations here as features ship. Likely sources: Duel (R5), Endless (R7), hand-picked decks (R19), Daily deck (R24) and lobbies (R13).

Shorter addresses to consider:

- Shorter parameter names: `/?c=c7xeww88p4pa`
- Paths: `/c/c7xeww88p4pa`, `/d/g1y5as4y7kkajg`, `/d/g1y5as4y7kkajg/p/747` (`p` for Practice). These need a Netlify rewrite so every path loads the app.
- The ID's first letter already gives its kind, so `/c7xeww88p4pa` could work alone.

Shorter IDs to consider (each character holds 5 bits):

- Generated deck, 14 characters: the kind letter, then a 32-bit seed, 21 bits of settings and version, and a 10-bit checksum. A 20-bit seed still allows about a million decks per combination of settings. With one 5-bit code for common settings and a 5-bit checksum, the ID drops to 7 characters, but more typos go unnoticed.
- Challenge, 12 characters: the kind letter, then 40 bits for the number, 4 for the ruleset and a 10-bit checksum. Small numbers could use fewer bits, but the ID's length would then hint at the number's size.
- Until the site is shared, the ID format can change in place, without a new kind letter. Update the "never change" comments and the fixed IDs in the tests to match (`src/decks/ids.ts`, `src/share/links.ts`).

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
