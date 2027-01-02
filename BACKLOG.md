# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |
| 9 | R102 | [Review the Stats page as a whole](#review-the-stats-page-as-a-whole) | Interface | M | M | — |
| 9 | R113 | [Remove replays](#remove-replays) | Interface | M | M | — |
| 9 | R116 | [Show and clear saved data in the menu](#show-and-clear-saved-data-in-the-menu) | Interface | M | M | — |
| 9 | R120 | [Replace the month calendar with an easier way to browse past days](#replace-the-month-calendar-with-an-easier-way-to-browse-past-days) | Interface | M | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | R117 | [Add a distinct sound for GO in the countdown](#add-a-distinct-sound-for-go-in-the-countdown) | feature | S | L | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | limitation | M | M | — | — |
| 9 | R102 | [Review the Stats page as a whole](#review-the-stats-page-as-a-whole) | improvement | M | M | — | — |
| 9 | R113 | [Remove replays](#remove-replays) | improvement | M | M | — | — |
| 9 | R116 | [Show and clear saved data in the menu](#show-and-clear-saved-data-in-the-menu) | feature | M | M | — | — |
| 9 | R120 | [Replace the month calendar with an easier way to browse past days](#replace-the-month-calendar-with-an-easier-way-to-browse-past-days) | improvement | M | M | — | — |
| 7 | R118 | [Match the installed app's colors to the theme](#match-the-installed-apps-colors-to-the-theme) | bug | S | L | — | — |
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

#### Add a distinct sound for GO in the countdown

**Ref:** R117
**Type:** feature
**Depends:** —
**Why** — The countdown plays the same beep for 3, 2 and 1, so the start has no sound of its own. A longer tone for GO would mark the moment the answers begin.
**Notes:** Planned sounds: a beep for 3, 2 and 1, then a longer one for GO. `SecondsToStart` in `src/game/GetReady.tsx` plays `count` for the last three seconds, for games, races and duels alike. It's gone from the screen at 0, so GO has to be played when the first number appears. Every sound theme in `src/sound/sounds.ts` has its own `count`, so each needs a longer one for GO. Open questions: whether the screen also shows the word GO, which would delay the first number or cover it, and whether the sound plays between a duel's numbers too.

### Interface

#### Remove replays

**Ref:** R113
**Type:** improvement
**Depends:** —
**Issue:** [#45](https://github.com/squalrus/numdeco.de/issues/45)
**Why** — Sharing after a replay sends the first try's score, pattern and picture, and nothing says so. Labelling it raises a harder question, which of the two scores a friend should beat. Without replays, every game played alone is a first try, so sharing is never ambiguous. Someone who wants to play more picks another mode.
**Notes:** An idea from Chad on 2026-12-31, not yet decided. Before, this item was to label a shared replay and show the first try beside it, which is still the fallback. Open questions:
- **Which decks?** Only daily ones, or also friends' links and past games opened from Stats.
- **What takes the button's place?** `src/decks/DeckScreen.tsx` offers "Play again for fun" on a played deck, and `src/game/ResultScreen.tsx` offers "Play again", which repeats a deck opened from its own page (`repeats` in `src/App.tsx`). Both could lead to a new deck: Practice after a daily deck, otherwise the same mode.
- **Races.** In a lobby, someone may already have played the chosen deck, and the lobby marks them. Either races stay the one exception, as today: saved in the history as a replay, with a coin, but without changing the first score or personal bests. Or such a race counts as Practice, which could then set a Practice best with numbers the player has seen.

Replays already in the history need to keep their tag, and the statistics must keep leaving them out. Also affected: `recorded` on the result screen, the `replay` value in `src/usage/events.ts` with the privacy page's wording in both languages, and README.md (the coins, first tries, the Stats table and the term **Replay**).

#### Review the Stats page as a whole

**Ref:** R102
**Type:** improvement
**Depends:** —
**Why** — The page has grown one section at a time, and each has its own rule for which games it counts. That started with Practice: it's for trying things out, so its games arguably shouldn't move a player's totals, though they're worth keeping in the history. Deciding that for one number at a time would make the page harder to follow, so review all of it together.
**Notes:** Nothing about Practice changes until the review. List what each section is for and which games it counts, then decide on one rule, or as few as possible, and say on the page what the numbers cover. Today:
- **Cards at the top** (`StatCards.tsx`): every stored game except duels, including Practice, replays and games that were quit, through `overviewOf` in `src/results/overview.ts`.
- **Progress by week, numbers by length and numbers missed most** (`progress.ts`): first tries of every type, including Practice and games that were quit.
- **Games per day** (`plays.ts`): every game of every type, by type.
- **Best score per day and personal bests** (`SCORED_TYPES` in `overview.ts`, `stats.ts`): one type at a time, so Practice has its own and is never mixed with others. Without replays, quit games and hand-picked decks.

Open questions: whether Practice is left out of the cards and the weekly progress by default, and if so, whether a setting counts it again; whether the page has too many sections, and in what order they belong. Daily decks are played in the Practice mode, and `typeOf` in `plays.ts` files them as Daily, so they must not be dropped with it. Someone who only plays Practice shouldn't find an empty page. Removing replays (R113) would make the rules simpler, so decide on that first if both are planned. README.md has a table of what counts where.

#### Decide on a German Impressum (legal notice)

**Ref:** R54
**Type:** limitation
**Depends:** —
**Why** — German law requires many business websites to have a legal notice (Impressum) with a postal address and a quick way to reach the publisher. The pages under `/de/` are clearly aimed at Germany, so the site may need one, and a missing one can lead to a formal legal warning.
**Notes:** A decision before it is a feature: does the site need one, given that the publisher is a US company? That needs legal advice, and an address Chad is willing to publish. If yes, it's a page at `/de/impressum`, linked from the menu on German pages, with its title and description under `pages` in `src/text/de.ts` and its address in `src/pages/address.ts`, `netlify.toml` and `public/sitemap.xml`. The postal address must be one where legal mail arrives, so a PO box isn't enough, and it must not be published without asking Chad. Check the privacy page's wording on the contact address at the same time.

#### Move the privacy page to Markdown

**Ref:** R87
**Type:** improvement
**Depends:** —
**Why** — The privacy text is long and is kept as strings in `src/text/en.ts` and `de.ts`, which makes it hard to read and edit as a whole. Markdown would let the text be read, reviewed and changed as prose, like the README.
**Notes:** Open questions: how the German version is kept in step with the English one (today the build fails if a translation is missing, and a Markdown file would need its own check); whether the page keeps its headings, links and the wording tied to features such as daily decks' counts and likes; and how the Markdown is turned into the page, using the same build step as the other pages in `scripts/pageHtml.ts`. Check the wording on what the browser saves and what the server stores against the code at the same time.

#### Show and clear saved data in the menu

**Ref:** R116
**Type:** feature
**Depends:** —
**Why** — The privacy page says what the browser keeps, but players have no place in the site to see it or to clear it. A menu entry that opens a dialog listing it, with a red clear button that asks first, makes the choice visible.
**Notes:** The data is in local storage, saved through `src/settings/storage.ts`: results, history, stats, plays, coins, daily scores, daily likes, counts not sent yet, player name, GitHub stars, theme and sound. The lobby someone is in is in session storage (`src/live/membership.ts`). Open questions: whether theme and sound are cleared too or kept; how the dialog is built from `src/shell/Dialog.tsx`, with its entry in `src/shell/MenuButton.tsx`. The dialog's text, in `src/text/en.ts` and `de.ts`, and the privacy page in both languages must say that the data stays in this browser and can be cleared at any time. Clearing doesn't remove the anonymous counts already sent to the server (plays, daily first tries and likes), so a deck played again after clearing is counted again there; that is accepted.

#### Match the installed app's colors to the theme

**Ref:** R118
**Type:** bug
**Depends:** —
**Issue:** [#52](https://github.com/squalrus/numdeco.de/issues/52)
**Why** — Installed on an Android phone, the app seems to take its colors from the manifest, not from the theme the player chose. With a dark theme, the phone's bars around the app would stay light.
**Notes:** `public/site.webmanifest` has one fixed light color, `#F6F5F1`, as both `theme_color` and `background_color`, and nothing sets a `theme-color` meta tag. The issue suggests a dynamic manifest. A `theme-color` tag that follows the theme may be simpler: set it in `index.html` before the page first draws, where the saved theme is already read, and again in `previewTheme` in `src/themes/currentTheme.ts`. With no theme chosen, it should follow the device's light or dark setting. Each theme's background is in `src/themes/themes.css` and `src/index.css`. To check on an Android phone: that the tag changes the bars in the installed app, and whether the splash screen still uses the manifest's color, which may have to be accepted.

#### Replace the month calendar with an easier way to browse past days

**Ref:** R120
**Type:** improvement
**Depends:** —
**Issue:** [#53](https://github.com/squalrus/numdeco.de/issues/53)
**Why** — The Daily page shows one calendar month at a time, so early in a month most of it is days that aren't open yet, and recent days are a page back. Scrolling back through previous days would keep the ones that can be played in view.
**Notes:** The days should use `PlayedTile` in `src/results/PlayedTile.tsx`, as the history does, and so should the home screen's last days (`RecentDays` in `src/daily/DailyCards.tsx`). `DayTile` can then go. The **Played tiles** section of `/style` has a proposal. How to scroll is open: the issue only suggests something other than an actual month, with a way to scroll to previous days. One option is a list or grid of tiles with the newest first, which loads older days as the player scrolls, back to the first daily deck in December 2026. `src/daily/Calendar.tsx` has the month, its weekdays and its buttons, and `src/daily/useMonthCounts.ts` gets everyone's plays and likes by month, so older months should be asked for only when they come into view. Keep it usable with a keyboard and a screen reader. Also affected: the legend (`src/daily/CalendarLegend.tsx`), the texts under `calendar` in `src/text/en.ts` and `de.ts`, README.md where it mentions the calendar, and the privacy page if it says how many months are asked for.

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
