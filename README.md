# numdeco.de

> Decode massive spelled-out numbers into raw digits under pressure.

Inspired by the *Schlag den Star* game **Zahlen schreiben**, **numdeco.de** ("Num Decode") challenges players to read long, unbroken written numbers and type the exact digits as fast as possible.

**Live:** <https://numdeco.de>

## Who It's For

numdeco.de is made for English speakers and inspired by German. That sets the order for the numbers, the interface and everything written about the game:

1. **English with German rules** comes first. It's the default, and new features are designed and written for it.
2. **German** comes second. Real German numbers are playable, and the interface is translated into German.
3. **Other languages** may follow later.

## Core Mechanics & Rulesets

- **English (German rules):** English vocabulary following German structure—no spaces under a million and flipped tens/ones (e.g., `oneandtwenty` = `21`), and spaces around `million`. This is the default. Players see it as just "English".
- **Deutsch:** Standard German compound numbers with the same structure (e.g., `einundzwanzig` = `21`), and spaces around `Million` / `Millionen`.

**English (Standard)**, without the swap, is no longer offered for new games. Old links, history and personal bests that use it still work.

A dialog switches ruleset, which is only possible outside a game. A button in the header switches between light and dark mode at any time, and the browser remembers it. Once a player has bought a theme, it opens a dialog with all of their themes instead.

Every finished game earns one **coin**, whatever its type, including replays, races and duels. A game that was quit earns none. From the first one on, a button beside the theme button shows the coins and opens the **store**, which sells themes and sounds. A sound's first tone can be heard before it's bought. Buying something also switches to it. Coins and purchases stay in the browser, and coins can't be bought. Games finished before there were coins count as far as the browser still has them.

The address alone decides the language, for the numbers and the interface together: `/` is always English, and `/de/` is always German. Nobody is redirected because of their browser or an earlier choice. Choosing a ruleset in the other language goes to that language's address. Shared decks work the same way: a German deck's link starts with `/de/d/`, and an English one's with `/d/`. Opening a German deck by its ID or from Stats also moves to `/de/`. What's new exists only in English, at `/changelog`.

Key presses, the 3, 2, 1 before a game, right and wrong answers, and the end of a game have short sounds. On phones that support it, which iPhones don't, touching the keypad also vibrates. A button in the header, beside the one for light and dark mode, turns the sounds and the vibration off, and the browser remembers that too. Once a player has bought a sound, it opens a dialog with off, on and their sounds instead.

## Addresses

Every screen has its own address, so it can be shared or bookmarked, and the browser's Back and Forward buttons work: `/daily`, `/practice`, `/time-attack`, `/endless`, `/past-days`, `/play-deck`, `/popular-decks`, `/my-decks`, `/stats` and `/lobby`, each also under `/de/`. A lobby's address is `/lobby/` and its code, which is the link that invites friends. My decks and Stats show what's saved in the visitor's own browser, so sharing those addresses doesn't share their contents.

A deck's address is always its link: `/d/` and its ID. Pressing Play in a mode or on the daily deck moves there, so an address copied during or after a game gives others the same numbers. It has no score in it; **Share this game** adds that. A deck you built opens at its link too, where you can change it and others can play it. Its address follows every change, and a link sent earlier keeps the numbers it had.

A game waits for a press of Play, then counts down three seconds before the first number appears and the clock starts. Quitting returns to where it was started, and going back or following the logo during a game counts as quitting. Before the first answer, any of these only cancels the game.

## Keypad & Input Rules

- **Unformatted Input:** Digits are entered as a raw, continuous string (`654321`) with no auto-commas.
- **All-or-Nothing Clear:** You can't delete a single digit. `Clear`, `Escape` and `Backspace` all wipe the entire entry.
- **Submit:** `Enter` submits. A wrong answer wipes the entry and you try the same number again, except in Duel.
- **One answer:** In Duel, the first answer to a number is final, right or wrong. You can still clear the entry before you submit.

## How It Works Intro

**How it works** teaches English speakers the two rules with one fixed example: no spaces, and swapped tens and ones. It ends with three numbers to try, of 3, 4 and 5 digits. It has no score, clock or share link, and its numbers always use English (German rules).

The **How it works** button is on the home screen and on the screens before a game. Its slides cover the page, and **Got it** closes them at any step. Until the first game, the home screen also shows an example, a random number from 21 to 98 in words and digits, and leaves out past days. Wide screens always show the example. Someone who opens a friend's link sees the shared game first and can look at How it works, which leads back to that game. It's hidden while the interface is in German, because it teaches with English words.

## Game Modes

In every mode, numbers get longer during the game, but in mixed lengths, so the next one is hard to predict. They also get more zeros, which are harder because the words skip them.

Practice, Time Attack and Endless are played alone or as a race with friends. Duel is only for playing with friends.

The **daily deck** is ten new numbers each day, played like Practice. Everyone gets the same numbers, whatever ruleset they use. A new deck starts at midnight in the player's own time zone. Opening a friend's daily link counts as your try for that day. The home screen shows how many people like today's deck, how you did once you've played it, and your last five days, and **All past days** a calendar where you can play any day you missed, back to December 2026. In both, a tiny square for each number shows how a played day went, in the colours of the pattern.

For every deck, your first try is the recorded score, saved in your browser. You can replay a deck for fun, but that score stays. Everyone gets a deck's numbers in the same order, also in a replay, so games can be compared number by number. Quitting, reloading or closing the page after answering at least once counts as a try too, with the score so far. Otherwise someone could look at the numbers first. Before the first answer, it's only a cancelled game.

**Stats** shows, from top to bottom:

- **Numbers at a glance** about the last 200 games, which is how many the browser stores, and how many daily decks in a row you have a score for. A missed day counts once you play its deck.
- **Progress by week:** numbers right first time, or time per number, for the last 12 weeks.
- **Games per day** of each type, for the last 30 days.
- **Best score per day** for one type of game at a time.
- **Hard numbers:** how often you got each length right first time, and the five numbers you missed most.
- **Personal bests** for daily decks and each game mode, in each ruleset.
- **Games:** every stored game. **View** opens the page of a game's deck, to play it again, share or like it. That page shows the first try, also for a replay. Duels have no deck to view.

What counts where:

| | Replays | Games you quit | Duels |
| --- | --- | --- | --- |
| Numbers at a glance | yes | yes | no |
| Games per day | yes | yes | yes |
| Best score per day, personal bests | no | no | no |
| Progress by week, hard numbers | no | yes | no |

A daily deck always counts as Daily, never as Practice. Hand-picked decks have no personal bests.

- **Practice:** Ten numbers with no time limit, from 3 up to 7 digits. A hand-picked deck is played to its end instead.
- **Duel:** Two or more players see each number at the same moment and answer it once. The fastest right answer wins the point. The host sets how many points win.
- **Time Attack (90s):** Solve as many numbers as possible before time runs out. Numbers go from 3 up to 7 digits.
- **Endless:** The clock starts at 30 seconds. A right answer adds 1 second per digit, a wrong one takes away 5, and the game ends when time runs out. Numbers go from 4 up to 12 digits.

## Scoring

While you play, a shrinking bar shows how much speed bonus is left, and a multiplier such as `×1.3` shows your streak.

- **Base:** 10 points per digit.
- **Speed:** up to double for a fast answer. The bonus runs out after 2 seconds per digit.
- **Streak:** 10% more for each number in a row you got right the first time, up to double.
- **Wrong answer:** ends the streak, and that number earns only its base points.

A finished game without a clock and with at least 5 numbers also gets a **grade**. It compares the score with the most the deck allows, which is every number answered instantly and right the first time. That makes different decks comparable. A game you quit gets none.

| S+ | S | A+ | A | B+ | B | C+ | C | D | F |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 90% | 85% | 75% | 65% | 57% | 50% | 45% | 40% | 35% | less |

A game without mistakes always gets at least a B, however slow. The limits are in [src/game/grade.ts](./src/game/grade.ts). Grades are never saved, so changing the limits regrades every game. Personal bests save the best percentage instead, which may come from another game than the best score.

## Look

The design uses the Barlow typeface, one accent colour and alarm-clock digits. While playing, the header keeps only what a game needs, and the navigation, footer and background are hidden, so little distracts from the number.

`/style` shows every colour, theme, sound, button, icon, text style and played card, with what each is for. It's for designers, only in English, and nothing links to it.

- **Text:** [src/text/](./src/text/), one file per language.
- **Colours:** at the top of [src/index.css](./src/index.css). Describe a new colour or icon in [src/style/patterns.ts](./src/style/patterns.ts), or a test or the build fails.
- **Text sizes:** up to 1.5rem, only the six named ones in the same file, such as `--text-m`. A test fails for any other.
- **Themes:** colours in [src/themes/themes.css](./src/themes/themes.css), prices in [src/themes/themes.ts](./src/themes/themes.ts), and a name in every language. A test checks that each sets every colour with enough contrast.
- **Sounds:** made in the browser from the tones in [src/sound/sounds.ts](./src/sound/sounds.ts), with prices in [src/sound/soundStyles.ts](./src/sound/soundStyles.ts).

## Search & Link Previews

The site targets people looking for German numbers practice. Play a deck, Popular decks, My decks, Stats, the lobby and `/style` stay out of search results. Titles and descriptions are under `pages` in [src/text/](./src/text/), and the build writes them into one HTML file per page and language, with links to the same page in other languages. A new page also needs its address in [src/pages/address.ts](./src/pages/address.ts), and in `netlify.toml` and `public/sitemap.xml` for each language. The app shows whatever the address says: [src/pages/route.ts](./src/pages/route.ts) reads it and [src/pages/navigation.ts](./src/pages/navigation.ts) changes it. Shared decks have their own link preview and stay out of search results.

## Privacy

The page at `/privacy` and `/de/privacy` says what happens to visitors' data. Update it, and its date in [src/pages/Privacy.tsx](./src/pages/Privacy.tsx), before the site saves something new in the browser or contacts another service. A test fails when either changes.

## Usage Counter

The live site tells our server when someone opens a page, starts, finishes or quits a game, cancels one before the first answer, opens or finishes How it works, shares a deck, copies a deck ID, or invites to or creates a lobby. The server adds one to that hour's total and stores nothing else: no visitor IDs, IP addresses, deck IDs, numbers or scores. Every possible event is listed in [src/usage/events.ts](./src/usage/events.ts), and the server refuses anything else. Previews and local copies aren't counted. Blockers and lost connections make the totals a little low.

To read them, open the `UsageObject` namespace in Cloudflare's dashboard under Durable Objects, choose Data Studio, and open the object named `all`. Hours are in UTC. For example, games per hour in the last day, shown in UTC-8:

```sql
SELECT datetime(hour, '-8 hours') AS local_hour, game, play, SUM(count) AS started
FROM usage
WHERE event = 'gameStarted' AND hour >= datetime('now', '-1 day')
GROUP BY hour, game, play
ORDER BY hour DESC;
```

## Listed Decks

`DecksObject` on our server keeps the listed decks and their counts, but no players, scores or names. [src/decks/publishing.ts](./src/decks/publishing.ts) has everything the site may send it.

- **Hand-picked decks** are listed only when their maker publishes them, because their ID holds the numbers someone typed. A random key in the maker's browser lets them take the deck down.
- **Generated decks** are listed while someone who has played them likes them. Their ID is only a random seed. One visitor can list three a minute.
- **Daily decks** have totals of finished first tries and likes, for all rulesets together. The browser sends only the day, never the deck's ID.

A first try counts whether it's played alone or in a race, once per browser. Finished games and likes that don't reach the server are kept in the browser and sent again when it's back online or the site is next opened, for up to 30 days. Each message has a random code of its own, which the server remembers for 30 days, so one that arrives twice counts once.

The browser only asks about or counts a deck it knows is listed: from a link with `published` in it, from the list, or from the player's own like. Each browser counts each thing once, never for its own decks, and not for replays or races. Someone determined can still fake counts, so the server limits how many one visitor can send, and nothing ranks players.

For what's popular today and this week, the server also keeps each deck's likes per day, in UTC, for the last seven days.

To remove a deck yourself, open the `DecksObject` namespace in Cloudflare's Data Studio, and the object named `all`: `DELETE FROM decks WHERE id = '…'`. To try listed decks locally, run `npm run server` and `npm run dev`. Site previews can show the live server's decks, but not change them.

## Terminology

Use these words the same way in the code, the interface and the docs.

| Term | Meaning |
| --- | --- |
| **Prompt** | The spelled-out number shown on screen, such as `einundzwanzig`. |
| **Ruleset** | How numbers are spelled out, such as English (German rules), which players see as "English". |
| **Challenge** | One number in one ruleset. |
| **Deck** | An ordered list of challenges, either generated or hand-picked. Every game is played from a deck. Generated decks never run out; hand-picked decks hold up to 100 challenges. |
| **My decks** | The decks a player built by typing numbers, kept with their names in this browser. |
| **Published deck** | A deck its maker made public, so it can appear under Popular decks and has counts. Its numbers can't change while it's published. |
| **Listed deck** | A deck that can appear under Popular decks and has counts: a published one, or a generated one while someone likes it. Used in the code only. |
| **Popular decks** | The listed decks in one language and the daily decks someone has finished or liked, by type of game: the first ten of all types together, or up to 50 of one. Of those ten, at most three are daily decks, unless there are too few others. For all time, those with the most finished first tries and likes come first, and a like counts as three tries; for today or this week, those with the most likes in that time. |
| **Deck counts** | A listed deck's public totals: first tries started, first tries finished and likes. |
| **Like** | A thumbs up for a deck from someone who has played it. It lists a generated deck. Hand-picked decks can only be liked once they're published. There is no thumbs down. |
| **Deck page** | A deck's own page, at `/d/` and its ID, or at `/daily` for today's. It shows how the first try went, or offers to play the deck. |
| **Seed** | The value a generated deck is built from. The same seed and settings always give the same deck. Hand-picked decks have no seed. Used in the code only: players see the deck ID instead. |
| **Daily deck** | The generated deck for one calendar day. Its seed is the date. |
| **Deck ID** | The code that identifies a deck, its ruleset and its game mode, such as `wrb1-w7v9`. The same numbers in another mode or ruleset have another ID. A generated deck's ID has 8 characters; a hand-picked deck's grows with every number, by about 5 characters for one of 5 digits. Capitals and hyphens don't matter. IDs don't show the answer, but they aren't secret: someone determined could decode one. |
| **Game mode** | The rules a game is played by: Practice, Duel, Time Attack or Endless. |
| **Intro** | The slides and three try-out numbers behind "How it works". Not a game mode. |
| **Recorded score** | The score of the first try of a deck in one game mode, finished or quit. It never changes. |
| **Personal best** | The best result so far in one game mode or in daily decks, in one ruleset, from first tries of generated decks. |
| **Grade** | A letter from S+ to F for a finished game, from its score as a share of the most its deck allows. Only for games without a clock and with at least 5 numbers. |
| **Replay** | Any later try of a deck that already has a recorded score. |
| **Stats** | The page with a player's numbers, graphs, personal bests and history. |
| **Cancelled game** | A game someone stopped before their first answer, alone, in a race or in a duel. It isn't saved, and the first try is still there. The usage counter keeps it apart from games that were quit. |
| **History** | The games saved in this browser, including replays and games that were quit. Players see it as "Games" in Stats. |
| **Pattern** | The row of symbols showing how each number went: fast (■), slow (◧) or retried (□). Shared messages use 🟩, ⬜ and ❌ instead, which have the same size in every font. In a duel, they stand for the fastest right answer, a slower one, and a wrong or missing one. |
| **Round** | One attempt at one challenge. |
| **Game** | One play-through of a deck in one game mode, from first round to final result. |
| **Lobby** | Where players gather online before a live game. Its host creates it and shares its code. |
| **Lobby code** | The 4 characters that let friends join a lobby, such as `K7PQ`. Capitals don't matter. Not a deck ID. |
| **Host** | The member of a lobby who picks the deck, starts the game and can remove others. If the host leaves, someone else takes over. |
| **Spectator** | Someone in a lobby who watches instead of playing, for example on a big screen at a party. The host can be one. |
| **Race** | A live game in which everyone in a lobby plays the same deck at their own pace, with a shared leaderboard. Not a game mode: a race is played in one, such as Practice. Players see it as a game. |
| **Duel** | A live game in which everyone answers the same number at the same moment, and the fastest right answer wins the point. It's a game mode of its own, without a deck: the server picks the numbers. |
| **Point** | In a duel, what a player wins for one number. In any other game, what a score is made of. |
| **Theme** | A set of colours for the whole site. Everyone has light and dark; the others cost coins. In German, *Design*. |
| **Coin** | What a finished game earns, to spend in the store. Has no value outside the game. |
| **Sound** | A style for all the short sounds in a game. Everyone has the default, called "On"; the others cost coins. |
| **Store** | The dialog where coins buy themes and sounds. |
| **Usage counter** | Our own hourly totals of page visits, games and a few actions, without anything about who they came from. |
| **Visit** | One opening of a page, including moving to it within the site. Not a person: reloading counts again. |

We say *deck*, not *set*: "set" is also a common verb, a JavaScript type and a scoring unit in sports.

## Sharing & Competing

- **Share a deck** by link from the result screen, so others play exactly the same numbers. A shared game includes your score to beat, your grade and your pattern. On phones, a picture of the result goes with it, drawn in the browser in your theme, and has the pattern in place of the message. Anyone can edit a link, so that score isn't proof.
- **Copy a deck's ID** by tapping it while playing, or **play a deck** by typing in its ID or pasting a link, under **Decks**. A future daily deck's ID is refused until its day.
- **Build a deck** under **My decks** by typing any numbers, and give it a name, which stays in your browser. It holds up to 100 in one language, and you can reorder, play and share it.
- **Like a deck** on its page once you've played it, so others find it under **Popular decks** and can play the same numbers. Choose a type of game there, and today, this week or all time.
- **Publish a deck** you built, so others can find it under **Popular decks**. Everyone can see how often it was finished and liked, and you also see how often it was started. Its name stays in your browser. To change or delete a published deck, take it down first, which deletes its counts.

## Playing With Friends

**Play with friends** creates a lobby, or joins one by its code, link or QR code. Everyone gives a name, and nobody needs an account. There is no list of open lobbies. While you're in one, the navigation on every other screen leads back to it, or lets you leave.

- **Lobby:** up to 50 players and 10 spectators, limits that only protect the server. Someone who loses the connection keeps their place for 2 minutes. A lobby ends 30 minutes after the last person disconnects, and always after a day.
- **Race:** the host picks a game mode or today's daily deck, and starts. Everyone begins at the same moment and plays at their own pace, with the same rules and scoring as alone. The highest score wins, and of equal scores the one who finished first. Anyone who quits comes last. The host can end a race for everyone.
- **Decks:** every race gets a new deck, except with the daily deck. A race counts as the recorded score like any first try, and the lobby marks players who have played the chosen deck before.
- **Duel:** the host picks how many points win: 3, 4, 6 or 10. With two players, 4 is a best of 7 and 6 a best of 11. Everyone has 20 seconds and one answer for each number, and others only see that you've answered. Once everyone has, or time runs out, the answers are revealed from the slowest or wrong ones up to the fastest. Each player gets a square per number: ■ for the fastest right answer, which wins the point, ◧ for a slower right one, and □ for a wrong or missing one. After five numbers in a row that nobody answered, the duel ends without a winner. If all others quit, the last player wins.
- **Secret numbers:** a duel's numbers are always new. The server makes each one when its round starts, so nobody can look ahead, not even the host.
- **Fair timing:** the time counts from when a number reaches each player. The server measures everyone's delay, allows up to half a second for it, and waits that long for a faster answer before giving the point.
- **Joining late:** someone who arrives during a race or duel watches it and can play in the next one.
- **Checked scores:** the browser judges answers at once, and the server judges them again with the same code. An answer more than 15 seconds late counts as given later.

## Tech stack

| Part | Built with | Manage |
| --- | --- | --- |
| Site | [React](https://react.dev) 19, [Vite](https://vite.dev) 8, TypeScript, plain CSS | — |
| Hosting | [Netlify](https://docs.netlify.com) | [Dashboard](https://app.netlify.com/projects/idyllic-pithivier-da13ef) |
| Lobby server, listed decks and usage counter | [Cloudflare Workers](https://developers.cloudflare.com/workers/) and [Durable Objects](https://developers.cloudflare.com/durable-objects/) with SQLite | [Dashboard](https://dash.cloudflare.com) |
| Tests | [Vitest](https://vitest.dev) | — |
| Code and issues | GitHub | [Issues](https://github.com/squalrus/numdeco.de/issues) |

Playing alone runs entirely in the browser. The server is needed for lobbies, popular decks, and the likes and finished counts of listed and daily decks. It also keeps the usage counter.

## Develop locally

Needs Node 22.19 or a newer LTS version. No accounts or environment variables are needed.

```sh
npm install
npm run dev      # start the local dev server, at http://localhost:5173
npm run server   # start the lobby server locally, at http://localhost:8787, for "Play with friends"
npm test         # run the tests
npm run build    # type-check and build to dist/
npm run preview  # serve the built site locally
```

To try a lobby on phones in the same network, run `npm run server -- --ip 0.0.0.0` and `npm run dev -- --host`.

## Project structure

| Folder | Contents |
| --- | --- |
| [src/](./src/) | The site, with a folder for each part, such as `decks` or `daily`. Tests sit beside the code. |
| [src/numbers/](./src/numbers/) | The rulesets, and spelling out numbers in them. |
| [src/game/](./src/game/) | Game modes, scoring, grades and the screens of a game. |
| [src/live/](./src/live/) | Lobbies, races and duels in the browser. [protocol.ts](./src/live/protocol.ts) has the messages exchanged with the server. |
| [server/](./server/) | The server on Cloudflare: [lobby.ts](./server/lobby.ts) has the rules of a lobby, [duel.ts](./server/duel.ts) those of a duel. Its settings are in [wrangler.jsonc](./wrangler.jsonc). |
| [scripts/](./scripts/) | Writes the HTML file of each page during the build, and sets up the tests. |
| [public/](./public/) | Icons, the sitemap and other files served as they are. |

## Deployment

Netlify hosts the site and reads its settings from [netlify.toml](./netlify.toml). Merging to `main` runs the tests, builds the site and puts it live. If a test or the build fails, the live site stays as it was. Each pull request gets its own preview, built the same way. GitHub only allows merging once that has worked, so a failing test blocks the merge, and changes can't be pushed straight to `main`.

Cloudflare hosts the lobby server at `live.numdecode.workers.dev`, and deploys it from `main` too. Nothing in this repository runs the tests before that deploy, so it relies on the check before merging. The two finish at different times. If a change means an older site or server would misunderstand the other, raise `PROTOCOL_VERSION` in [src/live/protocol.ts](./src/live/protocol.ts): players are then asked to reload. Previews of the site use the live server.

## Documentation

- [BACKLOG.md](./BACKLOG.md): planned work and what's next.
- [CHANGELOG.md](./CHANGELOG.md): what changed in each version.
- [CLAUDE.md](./CLAUDE.md): rules for working on the code, such as releases, wording and versions.

## License

[MIT](./LICENSE)
