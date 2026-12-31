# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 11 | R93 | [Keep the same number order in replays](#keep-the-same-number-order-in-replays) | Gameplay | S | M | — |
| 11 | R94 | [Play a sound for 3, 2, 1 before a game](#play-a-sound-for-3-2-1-before-a-game) | Gameplay | S | M | — |
| 10 | R97 | [Remove playing a deck by ID](#remove-playing-a-deck-by-id) | Interface | M | M | — |
| 10 | R98 | [Remove making and publishing own decks](#remove-making-and-publishing-own-decks) | Interface | M | M | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R93 | [Keep the same number order in replays](#keep-the-same-number-order-in-replays) | improvement | S | M | — | — |
| 11 | R94 | [Play a sound for 3, 2, 1 before a game](#play-a-sound-for-3-2-1-before-a-game) | feature | S | M | — | — |
| 7 | R104 | [Make the countdown before a duel 10 seconds](#make-the-countdown-before-a-duel-10-seconds) | improvement | S | L | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 15 | R99 | [Make the Decks view Daily](#make-the-decks-view-daily) | improvement | M | H | R97, R98 | — |
| 11 | R100 | [Show each day's finished count and likes](#show-each-days-finished-count-and-likes) | feature | S | M | R99 | — |
| 10 | R97 | [Remove playing a deck by ID](#remove-playing-a-deck-by-id) | improvement | M | M | — | — |
| 10 | R98 | [Remove making and publishing own decks](#remove-making-and-publishing-own-decks) | improvement | M | M | — | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | limitation | M | M | — | — |
| 9 | R102 | [Leave Practice out of totals by default](#leave-practice-out-of-totals-by-default) | improvement | M | M | — | — |
| 9 | R101 | [Retire the popular decks leaderboard](#retire-the-popular-decks-leaderboard) | improvement | M | M | R99 | — |
| 7 | R95 | [Rename "Change mode" to "Back to home"](#rename-change-mode-to-back-to-home) | improvement | S | L | — | — |
| 5 | R87 | [Move the privacy page to Markdown](#move-the-privacy-page-to-markdown) | improvement | M | L | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | R96 | [Sync games between devices with a code, without accounts](#sync-games-between-devices-with-a-code-without-accounts) | feature | L | M | — | — |
| 5 | R84 | [Consider IndexedDB for game records](#consider-indexeddb-for-game-records) | limitation | M | L | — | — |
| 5 | R103 | [Chart the usage counter](#chart-the-usage-counter) | feature | M | L | — | — |

---

## 📝 Open

### Number engine

### Gameplay

#### Keep the same number order in replays

**Ref:** R93
**Type:** improvement
**Depends:** —
**Issue:** [#41](https://github.com/squalrus/numdeco.de/issues/41)
**Why** — A deck's order matters when people compare or talk about their games. First tries and races already give everyone the same order, but replays shuffle numbers of the same length, so a replay isn't the same game.
**Notes:** This reverses R47, which shuffled replays so players can't learn the order by heart. Without it, replay scores and personal bests can improve through memorizing; the recorded first try isn't affected. Remove the shuffle from `src/App.tsx`, `src/game/game.ts` and `src/decks/replay.ts`, with its tests, and update the README's paragraph on replays. The comment in `src/results/progress.ts` gives the shuffle as one reason replays don't count in the stats; they should still not count, because their numbers are known.

#### Play a sound for 3, 2, 1 before a game

**Ref:** R94
**Type:** feature
**Depends:** —
**Issue:** [#42](https://github.com/squalrus/numdeco.de/issues/42)
**Why** — The countdown before a game is silent. A sound for each second would build anticipation and help players start on time without watching the digits.
**Notes:** Add a countdown sound to every sound style in `src/sound/sounds.ts`, and play it as each second appears in `src/game/GetReady.tsx`. Races use the same screen, so they'd get it too. It must stay silent when sound is off. Open questions: whether the start itself gets a different sound, and whether duels, which show the same digits through `SecondsToStart`, should have it. A browser may block sound until the player has touched the page, such as when a race starts after a reload.

#### Make the countdown before a duel 10 seconds

**Ref:** R104
**Type:** improvement
**Depends:** —
**Why** — A duel's first number comes 4 seconds after the host starts it, the same as a race. Ten seconds gives everyone in the lobby time to get ready after the last duel, and the 3, 2, 1 at the end is the standard countdown players already know.
**Notes:** The 4 seconds is `COUNTDOWN_MS` in `server/race.ts`, which `startDuel` in `server/duel.ts` uses for `nextAt`. Give duels their own constant, such as `DUEL_COUNTDOWN_MS = 10_000`, so races keep 4 seconds. The client already counts down to `nextAt` in `src/live/DuelScreen.tsx` with `SecondsToStart`, so it should need no change, but check that the countdown shows 3, 2, 1 at its end as the standard one does. Update the duel tests in `server/duel.test.ts` that use `COUNTDOWN_MS`. Only the timing changes, so `PROTOCOL_VERSION` probably stays. Open question: the item could instead mean the break between numbers within a duel, which is `breakMs` in `src/live/duel.ts`. Confirm which one before starting.

### Interface

#### Rename "Change mode" to "Back to home"

**Ref:** R95
**Type:** improvement
**Depends:** —
**Issue:** [#43](https://github.com/squalrus/numdeco.de/issues/43)
**Why** — The "Change mode" button on the result screen goes to the home page, so its label should say so.
**Notes:** Only the label changes. "Back to home" already exists as `backToHome` in `src/text/en.ts` and `de.ts` ("Zum Start"), so use it in `src/game/ResultScreen.tsx` and remove `result.changeMode`. Rename the `onChangeMode` prop to match, and update the tests that click "Change mode".

#### Remove playing a deck by ID

**Ref:** R97
**Type:** improvement
**Depends:** —
**Why** — Typing a deck ID is something few players need. It adds a page, a tab and text in two languages to the Decks view, and it is the least used way into a game.
**Notes:** Remove the `playDeck` page: its entry in `PAGE_PATHS` in `src/pages/address.ts`, `src/decks/PlayDeckScreen.tsx`, its tab in `src/decks/DecksHeading.tsx`, and the `playDeck` text in `src/text/en.ts` and `de.ts`. Keep opening a deck from a link, and the deck ID in the lobby protocol, so shared links and lobbies still work. Decide what `/play-deck` does afterwards: a redirect to the start page is the simplest. Removing the page changes what the site shows, not what it counts, but if any event goes from `src/usage/events.ts`, update the privacy page in both languages.

#### Remove making and publishing own decks

**Ref:** R98
**Type:** improvement
**Depends:** —
**Why** — Players don't seem to want to build their own decks. My decks, publishing and taking down add a set of pages, a server path and a key kept in the browser, all for something little used.
**Notes:** Remove My decks: the `myDecks` and `newDeck` routes in `src/App.tsx`, `src/decks/myDecks.ts`, `MyDecksScreen.tsx` and `MyDeckScreen.tsx`. Remove the publish control (`PublishDeck`, used by `src/game/ResultScreen.tsx`), and `publishDeck` and `takeDownDeck` in `src/decks/publishedDecks.ts`, with `publish` and `takeDown` in `server/DecksObject.ts`. Open question: decks already published as hand-picked stay in the server's list until something removes them, and only the browser that published one holds its key. Decide whether to delete them in a one-time change. Hand-picked deck IDs must still open from links and lobbies, so the parser stays. Check whether the lobby protocol changes; if it doesn't, `PROTOCOL_VERSION` stays.

#### Make the Decks view Daily

**Ref:** R99
**Type:** improvement
**Depends:** R97, R98
**Why** — Daily decks are what players come back for, and they already have a calendar. Making Daily the main view focuses the site on one thing, and daily decks would otherwise take most places on the leaderboard anyway.
**Notes:** Rename the Decks item in the navigation (`nav.decks` in `src/text/en.ts` and `de.ts`) to Daily, and point it at `/daily`. That page becomes the calendar of `src/daily/Calendar.tsx`, with today's deck at the top. Keep `/daily` and `/past-days` working, and decide whether `/past-days` redirects to `/daily`. Check `UNLISTED` in `src/pages/address.ts` once the pages change, so search engines see the new one.

#### Show each day's finished count and likes

**Ref:** R100
**Type:** feature
**Depends:** R99
**Why** — Players can see how many liked a day's deck, but not how many finished it. Showing both on each day makes the calendar a view of the community, not only of the player.
**Notes:** The server already keeps `completed` and `likes` per day, in the `days` table of `server/DecksObject.ts`, and `GET /decks?day=` returns both. The site asks only for likes (`dayLikes` in `src/daily/dayLikes.ts`), so have it read both and show them on each day in the calendar and on today's deck. Finished counts only first tries, alone or in a race, once per browser. Show it with `FinishedCount` in `src/decks/Likes.tsx`, a tick in a circle beside the number, and keep a zero as it is: days from before finishes were counted have likes but none finished. Add the text to `en.ts` and `de.ts`.

#### Retire the popular decks leaderboard

**Ref:** R101
**Type:** improvement
**Depends:** R99
**Why** — The leaderboard ranks decks by finished first tries and likes, and daily decks would take most of its places. Once Daily is the main view, a second ranking adds little, and it keeps counting decks nobody else plays.
**Notes:** Remove `/popular-decks` (`src/decks/PopularDecksScreen.tsx`, `popularDecks` in `src/decks/publishedDecks.ts`, the `type` and `period` options of `GET /decks`, and the non-daily part of `popular()` in `server/DecksObject.ts`). Generated decks would then no longer be listed when liked, so the like button on a generated deck goes too, and the server keeps no counts for them. The daily part of `popular()` is what R100 needs, so keep that or move it. Tests in `server/decks.test.ts` and `src/decks/publishedDecks.test.tsx` change with it, and so does the "Built by players" text.

#### Leave Practice out of totals by default

**Ref:** R102
**Type:** improvement
**Depends:** —
**Why** — Practice is for trying things out, so its games shouldn't move a player's totals. They are still worth keeping in history.
**Notes:** Practice games are saved in history, but the totals come from `SCORED_TYPES` in `src/results/overview.ts`, which includes practice. Take practice out of the default totals, add a setting to count it again, off by default, and say on the stats page what the totals cover. Daily, Time Attack and Endless keep counting. Daily decks are played in the Practice mode with a daily ID, and `typeOf` in `src/results/plays.ts` already files them as Daily, so check the change doesn't drop them too. Check whether a setting like this already exists before adding one.

#### Decide on a German Impressum (legal notice)

**Ref:** R54
**Type:** limitation
**Depends:** —
**Why** — German law requires many business websites to have a legal notice (Impressum) with a postal address and a quick way to reach the publisher. The pages under `/de/` are clearly aimed at Germany, so the site may need one, and a missing one can lead to a formal legal warning.
**Notes:** A decision before it is a feature: does the site need one, given that the publisher is a US company? That needs legal advice, and an address Chad is willing to publish. If yes, it's a page at `/de/impressum`, linked from the footer on German pages, with its title and description under `pages` in `src/text/de.ts` and its address in `src/pages/address.ts`, `netlify.toml` and `public/sitemap.xml`. The postal address must be one where legal mail arrives, so a PO box isn't enough, and it must not be published without asking Chad. Check the privacy page's wording on the contact address at the same time.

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

#### Sync games between devices with a code, without accounts

**Ref:** R96
**Type:** feature
**Depends:** —
**Why** — Results, personal bests and the calendar live in one browser, so a player on a phone and a laptop sees two different histories. A code passed from one device to the other would move them without an account, email address or name.
**Notes:** A decision before it is a feature: is a one-time code worth the work, and must it reach a server? The most anonymous option sends the data directly between the two devices and stores nothing on the server; the other stores an encrypted copy for a few minutes, keyed by the code, using the lobby server's Durable Object pattern in `server/`. Either way, the code must expire after one use, and anyone who sees it can copy the data, so it should be shown only on the player's own screen. Changes to the server need `PROTOCOL_VERSION` raised, and the privacy page in both languages must say what is sent and kept. Nothing that identifies a player may be counted, per `src/usage/events.ts`. Check first how R84 (IndexedDB) would change what there is to sync.

#### Chart the usage counter

**Ref:** R103
**Type:** feature
**Depends:** —
**Why** — The usage counter's hourly totals can only be read in Cloudflare's Data Studio, so trends are hard to see. A chart would show them at a glance, such as how visits and games change across a week.
**Notes:** A decision before it is a feature: where does the chart live? In Data Studio, a saved chart needs no code, and the README can link it. On a page in the app, it would need an endpoint for the totals and privacy-page wording for it. The data has no player, deck or score in it (`server/UsageObject.ts`), so either is safe to show. If it goes on a page, use the dataviz skill for the chart.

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
