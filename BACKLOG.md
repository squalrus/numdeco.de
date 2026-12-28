# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 15 | R25 | [Show the run as a pattern in share text](#show-the-run-as-a-pattern-in-share-text) | Gameplay | S | H | — |
| 14 | R13 | [Multiplayer server with lobbies](#multiplayer-server-with-lobbies) | Platform | M | H | — |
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
| 15 | R25 | [Show the run as a pattern in share text](#show-the-run-as-a-pattern-in-share-text) | improvement | S | H | — | — |
| 11 | R7 | [Endless mode](#endless-mode) | feature | S | M | — | — |
| 9 | R19 | [Build a deck while playing](#build-a-deck-while-playing) | feature | M | M | — | — |
| 9 | R32 | [Calendar of past daily decks](#calendar-of-past-daily-decks) | feature | M | M | — | — |
| 5 | R5 | [Duel against a bot](#duel-against-a-bot) | feature | M | L | — | — |
| 5 | R15 | [Audio-only mode with text-to-speech](#audio-only-mode-with-text-to-speech) | feature | M | L | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R9 | [Audio cues](#audio-cues) | feature | S | M | — | — |
| 11 | R20 | [About page](#about-page) | feature | S | M | — | — |
| 11 | R21 | [Translate the interface](#translate-the-interface) | feature | S | M | — | — |
| 11 | R34 | [Auto-select language from browser settings](#auto-select-language-from-browser-settings) | feature | S | M | — | — |
| 11 | R36 | [GitHub link and star count in the footer](#github-link-and-star-count-in-the-footer) | feature | S | M | — | — |
| 11 | R38 | [Typing tagline on the start screen](#typing-tagline-on-the-start-screen) | improvement | S | M | — | — |
| 11 | R39 | [Wider speed bar that shrinks from the middle](#wider-speed-bar-that-shrinks-from-the-middle) | improvement | S | M | — | — |
| 11 | R40 | [Show the deck's seed](#show-the-decks-seed) | feature | S | M | — | — |
| 9 | R28 | [Improve copy and SEO content](#improve-copy-and-seo-content) | improvement | M | M | — | — |
| 9 | R31 | [Design pass and logo](#design-pass-and-logo) | improvement | M | M | — | — |
| 7 | R23 | [Show the version in the footer](#show-the-version-in-the-footer) | feature | S | L | — | — |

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
**Depends:** —
**Why** — A daily deck is only one day's chance. A calendar lets players catch up on missed days and see their run of completed days at a glance.
**Notes:** Each day's deck comes from its date as the seed (R24), so a past day can be rebuilt exactly with no stored deck. The calendar marks which days were completed and with what score, using the scores the daily deck already saves for each day. Tapping a past day plays its deck; a day that was never played shows as open. Open questions: does a past day count toward a streak or the global leaderboard (R14), should a replay of a completed day count at all, and how far back does the calendar go.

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
**Notes:** English is the original and stays the default; German is the first translation, and others come later. New text is written in English first. Covers visible text such as "Clear", "Enter" and "Try again", plus the labels read by screen readers, and the page's `lang` attribute. Keep all text in one place per language so later features add to it. The language dropdown currently changes only the numbers. Open question: should the interface follow that dropdown, or have its own setting? Following it would mean English speakers who practise German numbers also get German buttons.

#### About page

**Ref:** R20
**Type:** feature
**Depends:** —
**Why** — Newcomers may not know the show or why German numbers read "backwards", so the game can seem confusing at first.
**Notes:** Two parts. The story: Chad watched Schlag den Star, was confused by the Zahlen schreiben game, and built this. The lesson: how German numbers are formed, such as `einundzwanzig` being "one-and-twenty", written as one word under a million. Chad should supply or approve the personal story. Write it in English, for English speakers; a German version comes with R21. Open question: should it say the site is unofficial and not connected to the show?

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

#### GitHub link and star count in the footer

**Ref:** R36
**Type:** feature
**Depends:** —
**Why** — Visitors who like the game should be able to find the code, follow it and star it. A visible star count also shows that other people use it.
**Notes:** Add a small footer with a link to the GitHub repository and its star count, fetched from the public GitHub API when the page loads. Show nothing if the request fails, so the footer never shows a broken count. Unauthenticated API calls are limited per hour per visitor, so cache the count in the browser for a while. Overlaps with R23 (version in the footer): build them as one footer. The count comes from a third-party site, so it needs no personal data and no cookie.

#### Typing tagline on the start screen

**Ref:** R38
**Type:** improvement
**Depends:** —
**Why** — The start screen doesn't yet mention the German twist. A one-line tagline about typing German-style numbers as fast as possible makes the purpose clear at a glance, and helps the link preview (R28).
**Notes:** Draft: "Type German-style numbers as fast as you can." It says "German-style" because the default game uses English words with German rules. Keep it to one line on the smallest phone. It is English copy, so it goes through the translation work (R21) when that lands. Also use it for the page description and the share preview text, so the three stay in step.

#### Wider speed bar that shrinks from the middle

**Ref:** R39
**Type:** improvement
**Depends:** —
**Why** — The bar under the number is the only sign of time left for a fast answer. It's thin and sits off-centre, so it's easy to miss while reading the number.
**Notes:** Make the bar wider, reaching the full width of the play column (it's capped at 24rem today). Centre it vertically between the number and the digit entry, with equal space above and below. Change it to shrink inward from both sides, so it empties toward the centre instead of left to right. In `src/index.css`, that means `transform-origin: center` on `.speed-bonus > div` and a matching `drain` keyframe. Keep the existing rules: the bar restarts per number and disappears after a wrong answer. Check the layout at 320px, where the number can take several lines.

#### Show the deck's seed

**Ref:** R40
**Type:** feature
**Depends:** —
**Why** — A visible seed shows that a deck can be replayed, and lets players see at a glance that they're on the same numbers.
**Notes:** Make it a small, deliberate part of the design, such as "Seed 20261228", on the play, result and invitation screens. A daily deck's seed is its date. Hand-picked decks have no seed. The seed alone doesn't recreate a deck, because the number lengths and growth matter too. Practice seeds run to 10 digits today; the shorter seeds in R27 would cut that to 7. Decided: tapping the seed copies the deck link, and players can type in a seed to play it. A typed seed uses the player's own ruleset and the mode they pick, since the same seed gives different numbers in Practice and Time Attack. Get the design first, using the prompt in R31. Open question: typing a future date would reveal that day's daily deck, so should those seeds be refused until the day arrives?

#### Improve copy and SEO content

**Ref:** R28
**Type:** improvement
**Depends:** —
**Why** — Clearer wording helps new players understand the game quickly, and better search metadata helps people find the site.
**Notes:** Review every visible text string for clarity and consistency, using the terms in README.md. For search, check the page title and description, the headings, and the link preview text, so each page says what it is. Keep the copy in one place per language so it lines up with R21 (Translate the interface). Write for English speakers first, including the search terms. Open questions: which English search terms should the site target, and does the About page (R20) carry most of the explanation.

#### Design pass and logo

**Ref:** R31
**Type:** improvement
**Depends:** —
**Why** — The game has grown from one screen into several modes, rulesets, an intro and sharing. The look should tie them together and give the site a logo people remember and want to share.
**Notes:** Clean and simple, with German design influences: the Bauhaus and Ulm school, Dieter Rams, and DIN-style type. The alarm-clock digits (R8) are the one signature element to build on. The logo should work at favicon size and in a share preview. The prompt below covers every open item with a visible part, including the seed (R40), speed bar (R39), footer (R23, R36), tagline (R38), share pattern (R25), already-played state (R26) and daily calendar (R32). Update it when new items need a design. Review the result against the current and planned features before building anything.

Prompt for Claude Design:

```
Design the UI and logo for numdeco.de ("Num Decode"), a browser game where players read a spelled-out number and type its digits as fast as they can. It's inspired by a game on the German TV show Schlag den Star.

AUDIENCE
English speakers first. The default game uses English words built by German rules: 47583 is "sevenandfortythousandfivehundredthreeandeighty". Real German is the second language, and others may follow. Use the English version in the mockups, plus one play screen in German. The interface is in English but will be translated, so leave room for text about 30% longer.

LOOK AND FEEL
Clean, simple and calm, with German design influences: the Bauhaus, the Ulm school, Dieter Rams and DIN-style type. Few colours, plenty of space, a strict grid. The signature element is the seven-segment alarm-clock digits used for answers and scores. Playing against other people is the heart of the game, so sharing and comparing should feel inviting.

LOGO
Memorable, iconic and easy to share. It must work at 16px, in one colour, on light and dark backgrounds, and in a 1200×630 link preview. Explore marks based on seven-segment digits or swapped tens and ones.

PART 1: DESIGN IN FULL
1. Start screen. Logo, tagline ("Type German-style numbers as fast as you can" is a draft), language picker, light/dark switch, Daily deck button with today's date (and today's score once played), Practice, Time Attack, "Play a seed" and "How it works". The picker must still work with ten or more languages.
2. Play screen. Round counter or countdown, streak multiplier, score, the spelled-out number, the typed digits, a keypad (0-9, Clear, Enter) and Quit. Show the "Try again" state and the last 10 seconds of Time Attack. The keypad must stay on screen and never move. Players can't delete a single digit, only clear them all.
3. Speed bar on the play screen. It shows how much speed bonus is left. Make it wide, centre it vertically between the spelled-out number and the typed digits, and shrink it inward from both sides. It disappears after a wrong answer.
4. Seed label. Every game is played from a deck of numbers built from a seed; the same seed and mode always give the same numbers. Show a small label such as "Seed 20261228" on the play, result and shared-link screens. Seeds have 1 to 10 digits, and a daily deck's seed is its date. Tapping the label copies a link to the deck. Show the normal, hover, focus, pressed, "Link copied" and copy-failed states. It must not distract from the number or invite accidental taps. Hand-picked decks have no seed, so show the screens without it too.
5. Play a seed. Type in a seed and choose Practice or Time Attack. Show the empty, filled and invalid states.
6. Already played. Opening a deck you've finished before shows your recorded score and offers "Play again for fun", making it clear that the recorded score won't change.
7. Result screen. Score, time, accuracy, the score to beat, a replay that shows "Your first try counts", Play again, Share this game, Change mode, and sharing a single number.
8. Share pattern. A row of symbols showing how each number went: fast and right, right but slow, or needed another try. Show it on the result screen and as plain text in a message. Don't rely on colour alone. Time Attack can have 30 or more numbers, so show how it wraps.
9. Shared-link screen. What a friend sees: the deck or daily date, mode, seed, score to beat, Play and Other games. Include a broken-link state.
10. Daily calendar. A month view for playing past daily decks. Show today, completed days with their score, missed days and future days.
11. How it works. Five slides that turn a normal English number into a German-style one using red underlines and moving words, then three numbers to try.
12. Footer. A GitHub link with the repository's star count, the version number and an About link. Show it without the star count too, and keep it off the play screen.

PART 2: SKETCH ONLY, SO THE SYSTEM HAS ROOM
- Lobby: create one, share its link, see who has joined, pick a deck. Then a live duel, best of 7 or 11, with both players' points, who answered first, and the result.
- Leaderboard for the daily deck.
- Game history, personal bests and stats.
- Deck builder: collect numbers while playing, then name, reorder and share them.
- Endless mode, with numbers in the billions that can fill several lines.
- Sound on/off control, and an audio-only mode with no written number.
- About page: the story behind the game and how German numbers work.
- A small consent notice, in case analytics is added.

REQUIREMENTS
- Light and dark mode, at 320px, 375px and desktop widths.
- Text contrast of at least 4.5:1, visible focus rings, full keyboard use, touch targets of at least 44px, and a reduced-motion version of every animation.
- It's built in React with plain CSS, so keep components simple and avoid heavy images.

DELIVER
Start with two or three directions, each showing the logo, start screen and play screen. Recommend one and say why. For the chosen direction, deliver the logo as SVG, colour, type and spacing tokens, the Part 1 screens with all their states, and quick sketches for Part 2.
```

### Platform

#### Log completed games on the device

**Ref:** R26
**Type:** feature
**Depends:** —
**Why** — A history of finished games lets players replay or share an old one, and gives stats and personal bests something to work from.
**Notes:** Start with `localStorage`. For each finished game, save the deck ID (which includes the seed), mode, score, accuracy, time and date. Hand-picked decks have no seed, so log the deck ID for every game. The log also gives every deck an "already played" state: the first finished score is recorded, and opening the deck again shows that score and offers "Play again for fun", which never changes it. The daily deck already saves its first score this way (`src/daily/daily.ts`), so extend that to all decks and add the notice before play, not only on the result. Practice decks are new each time, so this mostly matters for shared links and typed-in seeds (R40). Open question: does the same deck in another ruleset count as already played? For the daily deck it does. Set a limit on entries, and include a format version so the log can move to a server later. Open question: should there be a history screen now, or only the saved data?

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
