# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 12 | R56 | [Lobby and Race](#lobby-and-race) | Platform | L | H | — |
| 11 | R57 | [One start screen, without the first-visit panel](#one-start-screen-without-the-first-visit-panel) | Interface | S | M | — |
| 11 | R61 | [Clearer secondary buttons on the playing screen](#clearer-secondary-buttons-on-the-playing-screen) | Interface | S | M | — |
| 11 | R62 | [Rename "Other games" to say what it means](#rename-other-games-to-say-what-it-means) | Interface | S | M | — |
| 11 | R66 | [Pattern icons for each number after a game](#pattern-icons-for-each-number-after-a-game) | Interface | S | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R63 | [A personal best row for Daily decks](#a-personal-best-row-for-daily-decks) | improvement | M | M | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R57 | [One start screen, without the first-visit panel](#one-start-screen-without-the-first-visit-panel) | improvement | S | M | — | — |
| 11 | R61 | [Clearer secondary buttons on the playing screen](#clearer-secondary-buttons-on-the-playing-screen) | improvement | S | M | — | — |
| 11 | R62 | [Rename "Other games" to say what it means](#rename-other-games-to-say-what-it-means) | improvement | S | M | — | — |
| 11 | R66 | [Pattern icons for each number after a game](#pattern-icons-for-each-number-after-a-game) | improvement | S | M | — | — |
| 10 | R59 | [Keep the site header on the playing screen](#keep-the-site-header-on-the-playing-screen) | improvement | M | M | — | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | feature | M | M | — | — |
| 9 | R58 | [Navigation for My decks and History](#navigation-for-my-decks-and-history) | improvement | M | M | — | — |
| 9 | R67 | [Find a better word than "deck"](#find-a-better-word-than-deck) | improvement | M | M | — | — |
| 9 | R68 | [Revisit the SEO text and share text](#revisit-the-seo-text-and-share-text) | improvement | M | M | — | — |
| 7 | R64 | [Tidy the history rows and show the pattern key once](#tidy-the-history-rows-and-show-the-pattern-key-once) | improvement | S | L | — | — |
| 7 | R65 | [Gold border for personal best rows](#gold-border-for-personal-best-rows) | improvement | S | L | — | — |
| 7 | R60 | [Move the sound toggle beside the theme toggle](#move-the-sound-toggle-beside-the-theme-toggle) | improvement | S | L | R59 | — |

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

#### A personal best row for Daily decks

**Ref:** R63
**Type:** improvement
**Depends:** —
**Why** — The start screen shows the scores of the last five daily decks, but History's personal bests don't list them. A player who wants to know their best daily result has to look at the calendar.
**Notes:** Personal bests are kept per mode and ruleset (`stats.ts`, `addToStats`), and a daily deck is played in Practice, so its games already count towards Practice's best. Open question first: should Daily be its own row, or stay inside Practice, which is simpler and matches how it's scored? If it's its own row, the stats key needs a new mode-like key, and existing bests must keep working.

### Interface

#### One start screen, without the first-visit panel

**Ref:** R57
**Type:** improvement
**Depends:** —
**Why** — On a first visit, the start screen swaps its game buttons for a large How it works panel with slides, and the layout changes until the player skips or finishes it. The How it works button is prominent enough on its own, so the start screen should look the same every time.
**Notes:** The panel is the teaching state of `src/game/StartScreen.tsx` (`isTeaching`, and the `IntroCard` it renders) and its layout in `src/game/Start.css` (`.start.teaching`, `.teaching`). Remove it, and the button stays a normal button that opens the slides, as it does later. Check what still depends on the first visit: the `firstVisit` highlight on the ready and invitation screens (which makes How it works an `offer` button until it has been seen), and the `introSeen` setting, which the privacy page lists under what the browser saves. Keep the setting only if that highlight stays, and then update the privacy page. The README's How it works section says the slides open on the start screen on a first visit, so change it too. Tests in `src/intro/Intro.test.tsx` and `src/App.test.tsx` may expect the panel.

#### Navigation for My decks and History

**Ref:** R58
**Type:** improvement
**Depends:** —
**Why** — My decks and History can only be reached from the small row of buttons under the start screen's modes. Someone who has built decks or played a lot has no obvious way to get to them from other screens, and on phones the header is already full with the language picker and Play a deck.
**Notes:** Two options: a sub-navigation row shown on every screen, or a profile dropdown in the header. Choose after trying both on a phone and a desktop. Keep the addresses (`/my-decks`, `/history` and their German versions), which the navigation tests check, so only the way to reach them changes. On phones the header has no room for another button: `src/shell/Shell.css` already shortens names below 23.375rem. The start screen's More row (My decks, How it works, History) changes with this, and How it works must stay easy to find. Check that Back and Forward still behave.

#### Keep the site header on the playing screen

**Ref:** R59
**Type:** improvement
**Depends:** —
**Why** — The playing screen has no header, footer or backdrop, so nothing distracts from the number (see the Look section of the README). The cost is that players lose the site's navigation, the sound and theme controls, and the way back, until they quit. The blank space around the number can stay, but the site's chrome can stay in place with it.
**Notes:** The game is drawn before the Shell in `content()` in `src/App.tsx`, so it would move inside `Shell` with the number as the only content. Hide during a game what can't change mid-game: the language picker (the ruleset is fixed, see the README), the Play a deck button, and the footer's links. Quit must stay one click, as it is in `.play-top`. The header's links and buttons come before the number in the tab order, so check that Enter still starts the next answer straight away. Update the Look section and the playing-screen rules in the README, and the test that checks the playing screen has no header.

#### Move the sound toggle beside the theme toggle

**Ref:** R60
**Type:** improvement
**Depends:** R59
**Why** — The sound button is in the playing screen's top bar, away from the theme button. The two controls that change how the site looks and sounds should be together, in the same style.
**Notes:** Once R59 keeps the header on the playing screen, move `SoundToggle` (`src/sound/SoundToggle.tsx`, used only in `PlayScreen.tsx`) into the header next to `ThemeToggle` in `src/shell/Shell.tsx`, using the same button style. The README says a button on the playing screen turns the sounds off, so update that sentence. The sound setting itself is already on the privacy page, so it doesn't change.

#### Clearer secondary buttons on the playing screen

**Ref:** R61
**Type:** improvement
**Depends:** —
**Why** — On the playing screen, Quit, the deck ID and the sound button are small, quiet controls with no clear order, so they're easy to miss and hard to tell apart from the number. They're the buttons players use most after Enter.
**Notes:** See `.play-top` and `.play-tools` in `src/game/Play.css`, and `DeckIdLabel`. Quit is a `button text`, so it's the quietest of them. Make the tap targets at least 44px, keep them clear of the number and its speed bonus bar, and check portrait and landscape on a phone. If R59 and R60 ship first, this item applies to the header instead, so do it after them.

#### Rename "Other games" to say what it means

**Ref:** R62
**Type:** improvement
**Depends:** —
**Why** — "Other games" is the button under the ready screen and the invitation screen that goes back to the start. The start has the other modes, but it also has the daily deck, My decks and History, so the label doesn't say where it goes.
**Notes:** The text is `otherGames` in `src/text/en.ts` and `de.ts` (used by `ReadyScreen` and `InvitationScreen`). Options: "Other modes", or "Back to start", which is accurate and what it does. The German text needs the same choice.

#### Tidy the history rows and show the pattern key once

**Ref:** R64
**Type:** improvement
**Depends:** —
**Why** — In History, the "Replay" tag sits after the title, so rows with a replay are taller than rows without one, and the list looks uneven. The fast, slow and retried key is shown per row, which takes space that could go to the rows.
**Notes:** The tag is `replay-tag` in `GameRow` in `src/results/HistoryScreen.tsx`, and the pattern is `RunPattern` in `src/results/RunPattern.tsx`. Give the tag a fixed place, such as its own column or a line that's always there, so every row is the same height. Show the key once above the list, using `t.marksLabel` and `t.marks`. Check narrow phones, where the title and the tag share a line.

#### Gold border for personal best rows

**Ref:** R65
**Type:** improvement
**Depends:** —
**Why** — Personal bests are listed with the games, and they look like any other row. A gold border would show at a glance which rows are bests.
**Notes:** The personal best rows are built in `HistoryScreen` with the key `best:` and the games below them use the same `GameRow`. Add a class for them in `src/results/HistoryScreen.css`. Gold must stay readable on the light and dark backgrounds, so pick the colours in `src/index.css` and check contrast in both. Don't rely on the colour alone: the row should also say "Personal best", which it may already do.

#### Pattern icons for each number after a game

**Ref:** R66
**Type:** improvement
**Depends:** —
**Why** — After a game, the result screen shows one pattern for all numbers, and the "Add numbers to a deck" list shows the numbers without it. Seeing which numbers were fast, slow or retried next to each number would help the player decide which to practise.
**Notes:** The marks are in `game.marks`, one for each round in the order played, and `playedChallenges(game)` in `src/game/game.ts` gives the numbers in the same order. The list is `AddNumbers` in `src/decks/AddNumbers.tsx`, and the symbols are in `src/results/pattern.ts` (■ ◧ □). Use the same symbols and labels as the pattern, so the key stays the same. A replay's marks are in its shuffled order, so check that the numbers and marks still match.

#### Find a better word than "deck"

**Ref:** R67
**Type:** improvement
**Depends:** —
**Why** — "Deck" is a collection of numbers that a player builds, saves, shares and plays. It's not obvious to everyone, and the terminology table in the README says we chose it over "set".
**Notes:** Candidates to compare on the start screen, the share text and the German text: "list", "round", "pack", "set" (already rejected), "run", "drill". The README terminology table must change first, as CLAUDE.md requires, before any code or text uses a new word. The code is full of `deck` (`GeneratedDeck`, `deckId`, `myDecks`), so renaming the words players see is M, and renaming the code too is L. The deck ID and its link (`/d/`) may be kept as they are, since they're shared links.

#### Revisit the SEO text and share text

**Ref:** R68
**Type:** improvement
**Depends:** —
**Why** — The page titles, descriptions and share messages were written before the lobby, the history and the new start screen existed. Some still describe the game without the newer features, and some share text may not say what the link does.
**Notes:** The titles and descriptions are `pages` in `src/text/en.ts` and `de.ts`. The share messages are in `src/share/shareText.ts` and the lobby invitation in `t.lobby.invitation`. Titles must stay within 60 characters and descriptions within 160 (a test checks this). Check the German text, which was written separately, and the link previews on `scripts/pageHtml.ts`. Do this after R67, so the new word is used everywhere at once.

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
