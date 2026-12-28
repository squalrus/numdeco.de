# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 17 | R24 | [Daily deck](#daily-deck) | Gameplay | S | H | — |
| 14 | R5 | [Duel against a bot](#duel-against-a-bot) | Gameplay | M | H | — |
| 13 | R26 | [Log completed games on the device](#log-completed-games-on-the-device) | Platform | S | M | — |
| 11 | R7 | [Endless mode](#endless-mode) | Gameplay | S | M | — |
| 11 | R9 | [Audio cues](#audio-cues) | Interface | S | M | — |

---

## 🧭 By domain

### Number engine

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | R33 | [Decide whether to keep English (Standard)](#decide-whether-to-keep-english-standard) | cleanup | S | L | — | — |
| 5 | R12 | [French and Danish hardcore rulesets](#french-and-danish-hardcore-rulesets) | feature | M | L | — | — |

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 17 | R24 | [Daily deck](#daily-deck) | feature | S | H | — | — |
| 14 | R5 | [Duel against a bot](#duel-against-a-bot) | feature | M | H | — | — |
| 11 | R7 | [Endless mode](#endless-mode) | feature | S | M | — | — |
| 11 | R25 | [Show the run as a pattern in share text](#show-the-run-as-a-pattern-in-share-text) | improvement | S | M | — | — |
| 9 | R19 | [Build a deck while playing](#build-a-deck-while-playing) | feature | M | M | — | — |
| 9 | R32 | [Calendar of past daily decks](#calendar-of-past-daily-decks) | feature | M | M | R24, R26 | — |
| 5 | R15 | [Audio-only mode with text-to-speech](#audio-only-mode-with-text-to-speech) | feature | M | L | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R9 | [Audio cues](#audio-cues) | feature | S | M | — | — |
| 11 | R20 | [About page](#about-page) | feature | S | M | — | — |
| 11 | R21 | [Translate the interface](#translate-the-interface) | feature | S | M | — | — |
| 9 | R28 | [Improve copy and SEO content](#improve-copy-and-seo-content) | improvement | M | M | — | — |
| 9 | R31 | [Design pass and logo](#design-pass-and-logo) | improvement | M | M | — | — |
| 7 | R23 | [Show the version in the footer](#show-the-version-in-the-footer) | feature | S | L | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | R26 | [Log completed games on the device](#log-completed-games-on-the-device) | feature | S | M | — | — |
| 11 | R10 | [Personal bests and stats](#personal-bests-and-stats) | feature | S | M | R26 | — |
| 10 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | feature | M | M | — | — |
| 9 | R16 | [Synced online duels](#synced-online-duels) | feature | M | M | R5, R13 | — |
| 7 | R14 | [Global leaderboard for the daily deck](#global-leaderboard-for-the-daily-deck) | feature | L | M | R24 | — |
| 5 | R27 | [Shorten share links](#shorten-share-links) | improvement | M | L | — | — |

---

## 📝 Open

### Number engine

#### French and Danish hardcore rulesets

**Ref:** R12
**Type:** feature
**Depends:** —
**Why** — Base-20 counting gives experienced players a harder test.
**Notes:** Example: `quatre-vingt-dix-neuf` = 99. The spec's `language` flag lists only `de`, `en` and `fr`, so Danish needs adding. Danish also flips tens and ones.

#### Decide whether to keep English (Standard)

**Ref:** R33
**Type:** cleanup
**Depends:** —
**Why** — Standard English has no swapped tens and ones, so it skips the twist the game is built on. Dropping it would leave one English choice and a simpler language picker.
**Notes:** Under review; it stays available until Chad decides. If it goes, remove it from the picker and the README, and move players who saved it to English (German Rules). Its code in `src/decks/ids.ts` must never be reused for another ruleset. Links that use it can simply stop working if the site hasn't been shared yet; otherwise keep the ruleset readable but hidden from the picker. The intro doesn't use this ruleset, but one of its tests does (`src/intro/Intro.test.tsx`).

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

#### Calendar of past daily decks

**Ref:** R32
**Type:** feature
**Depends:** R24, R26
**Why** — A daily deck is only one day's chance. A calendar lets players catch up on missed days and see their run of completed days at a glance.
**Notes:** Each day's deck comes from its date as the seed (R24), so a past day can be rebuilt exactly with no stored deck. The calendar marks which days were completed and with what score, which needs the game history from R26. Tapping a past day plays its deck; a day that was never played shows as open. Open questions: does a past day count toward a streak or the global leaderboard (R14), should a replay of a completed day count at all, and how far back does the calendar go.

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

#### Improve copy and SEO content

**Ref:** R28
**Type:** improvement
**Depends:** —
**Why** — Clearer wording helps new players understand the game quickly, and better search metadata helps people find the site.
**Notes:** Review every visible text string for clarity and consistency, using the terms in README.md. For search, check the page title and description, the headings, and the link preview text, so each page says what it is. Keep the copy in one place per language so it lines up with R21 (Translate the interface). Open question: which search terms should the site target, and does the About page (R20) carry most of the explanation.

#### Design pass and logo

**Ref:** R26
**Type:** improvement
**Depends:** —
**Why** — The game has grown from one screen into several modes, rulesets, an intro and sharing. The look should tie them together and give the site a logo people remember and want to share.
**Notes:** Clean and simple, with German design influences: the Bauhaus and Ulm school, Dieter Rams, and DIN-style type. The alarm-clock digits (R8) are the one signature element to build on. The logo should work at favicon size and in a share preview. Start from the design prompt below, then review the result against the current and planned features before building anything.

Prompt for Claude Design:

```
Design the UI and logo for numdeco.de, a browser game where players read a spelled-out number and type its digits as fast as they can.

Look and feel: clean, simple and calm, with German design influences: the Bauhaus and Ulm school, Dieter Rams' restraint, and DIN-style type. Use few colours, plenty of white space, and strict grid alignment. Support light and dark mode with equal care. The alarm-clock seven-segment digits are the one signature element; build the look around them.

Logo: memorable and iconic, and easy to share. It must work at favicon size (16px), as a 1200×630 link preview and in a single colour. Explore a mark that uses seven-segment digits, a number, or a spelled-out word in a bold geometric form. Show the logo on light and dark backgrounds.

Screens to design, each in both light and dark mode, at phone and desktop widths:
1. Start: the game name, a language picker, a light/dark switch, the modes (Practice, Time Attack, and later Duel and Endless), a daily deck button, a "How it works" link, and a link to the About page.
2. Intro: a slide with a German number written as one word; the same number in English with its spaces and hyphens; a rule slide that underlines and removes the spaces; a rule slide that underlines and swaps the tens and ones; a reading slide that types out the digits; then three numbers to try.
3. Play: the number as the focus, a round counter, a streak multiplier, the score, a speed bar that drains, a "Try again" state, and a keypad (digits 0–9, Clear, Enter). Digits are typed as one string with no commas and no way to delete a single digit.
4. Result: a large score, comparison with a score to beat, accuracy, "Play again", "Share this game", "Change mode", and a collapsed list to share single numbers.
5. Invitation: opened from a shared link, showing the deck, its mode and the score to beat, with "Play" and "Not now".
6. Time Attack: a countdown in the same digits, with the last 10 seconds in a warning colour.
7. Settings and About: the ruleset list, a theme switch, and the About text (the story behind the game and how German numbers are formed).
8. Empty and error states: a broken link, and a page with no results yet.

Planned features to leave room for: Duel (best of 7 or 11, against a bot or a person on one device), Endless (grows into millions and billions), a Daily deck with a date, building a deck from numbers collected while playing, a history of finished games with personal bests, a live lobby with a shareable link, and a global leaderboard. Include a spot for a visible version number in the footer.

Text is in English, with German numbers as the content. The interface must be translatable, so leave room for longer words (German is often 30% longer than English).

Accessibility: text contrast of at least 4.5:1, focus rings on every control, keypad buttons at least 48px, and no motion that ignores reduced-motion settings.

Deliver: the logo in SVG, a colour and type system with tokens, and component layouts for the screens above.
```
 games on the device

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
