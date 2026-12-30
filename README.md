# numdeco.de

> Decode massive spelled-out numbers into raw digits under pressure.

Inspired by the *Schlag den Star* game **Zahlen schreiben**, **numdeco.de** ("Num Decode") challenges players to read long, unbroken written numbers and type the exact digits as fast as possible.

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

Every finished game earns one **coin**, whatever its type, including replays, races and duels. A game that was quit earns none. From the first one on, a button beside the theme button shows the coins and opens the **store**, which sells themes and sounds. A sound can be heard before it's bought. Buying something also switches to it. Coins and purchases stay in the browser, and coins can't be bought. Games finished before there were coins count as far as the browser still has them.

The address alone decides the language, for the numbers and the interface together: `/` is always English, and `/de/` is always German. Nobody is redirected because of their browser or an earlier choice. Choosing a ruleset in the other language goes to that language's address. Shared decks work the same way: a German deck's link starts with `/de/d/`, and an English one's with `/d/`. Opening a German deck by its ID or from Stats also moves to `/de/`. What's new exists only in English, at `/changelog`.

Key presses, right and wrong answers, and the end of a game have short sounds. A button in the header, beside the one for light and dark mode, turns them off, and the browser remembers that too. Once a player has bought a sound, it opens a dialog with off, on and their sounds instead.

## Addresses

Every screen has its own address, so it can be shared or bookmarked, and the browser's Back and Forward buttons work: `/daily`, `/practice`, `/time-attack`, `/endless`, `/past-days`, `/play-deck`, `/popular-decks`, `/my-decks`, `/stats` and `/lobby`, each also under `/de/`. A lobby's address is `/lobby/` and its code, which is the link that invites friends. My decks and Stats show what's saved in the visitor's own browser, so sharing those addresses doesn't share their contents.

A deck's address is always its link: `/d/` and its ID. Pressing Play in a mode or on the daily deck moves there, so an address copied during or after a game gives others the same numbers. It has no score in it; **Share this game** adds that. A deck you built opens at its link too, where you can change it and others can play it. Its address follows every change, and a link sent earlier keeps the numbers it had.

A game waits for a press of Play, because its clock starts at once. Quitting returns to where it was started, and going back or following the logo during a game counts as quitting.

## Keypad & Input Rules

- **Unformatted Input:** Digits are entered as a raw, continuous string (`654321`) with no auto-commas.
- **All-or-Nothing Clear:** You can't delete a single digit. `Clear`, `Escape` and `Backspace` all wipe the entire entry.
- **Submit:** `Enter` submits. A wrong answer wipes the entry and you try the same number again, except in Duel.
- **Sudden Death:** In Duel, a wrong answer puts you out for that number. The last player left wins the point.

## How It Works Intro

**How it works** teaches English speakers the two rules with one fixed example: no spaces, and swapped tens and ones. It ends with three numbers to try, of 3, 4 and 5 digits. It has no score, clock or share link, and its numbers always use English (German rules).

The **How it works** button is on the start screen and on the screens before a game, where it stands out until the browser remembers that it has been seen. Its slides cover the page, and **Got it** closes them at any step. Until the first game, the start screen also shows an example, a random number from 21 to 98 in words and digits, and leaves out past days. Wide screens always show the example. Someone who opens a friend's link sees the shared game first and can look at How it works, which leads back to that game. It's hidden while the interface is in German, because it teaches with English words.

## Game Modes

In every mode, numbers get longer during the game, but in mixed lengths, so the next one is hard to predict. They also get more zeros, which are harder because the words skip them.

Practice, Time Attack and Endless are played alone or as a race with friends. Duel is only for playing with friends.

The **daily deck** is ten new numbers each day, played like Practice. Everyone gets the same numbers, whatever ruleset they use. A new deck starts at midnight in the player's own time zone. Opening a friend's daily link counts as your try for that day. The start screen shows how many people like today's deck, your score and grade once you've played it, and your scores of the last five days, and **All past days** a calendar where you can play any day you missed, back to December 2026.

For every deck, your first try is the recorded score, saved in your browser. You can replay a deck for fun, but that score stays. A replay shuffles numbers of the same length, so you can't learn the order by heart. The first try has the same order for everyone. Quitting, reloading or closing the page after answering at least once counts as a try too, with the score so far. Otherwise someone could look at the numbers first.

**Stats** starts with a few numbers about your last 200 games, which is how many the browser stores, and how many daily decks in a row you have a score for. A day you missed counts once you play its deck. **Progress by week** shows how many numbers you got right first time, or your time per number, for each of the last 12 weeks. Another graph shows how many games of each type you played on each of the last 30 days, and the total. A third shows each day's best score for one type of game at a time, from the stored games. Like personal bests, it leaves out replays and games you quit; the numbers at the top and the games per day count them. Then come how often you got numbers of each length right first time, and the five numbers you missed most, with the newest first among those missed equally often. These two and the weekly progress count only first tries, including games you quit, because a replay's order isn't saved. At the end, it lists the stored games, with a corner in the colour of their type. Choosing one shows how each number went, with buttons to replay, share or save its deck. Duels are listed too, with the points and who won, but there's no deck to play again, and the numbers at the top leave them out. It also shows your **personal bests** for daily decks and for each game mode, in each ruleset: score, grade, accuracy, and time or numbers solved. A daily deck counts as Daily whenever it's played, and never as Practice. Only the first try of a generated deck counts towards them.

- **Practice:** Ten numbers with no time limit, from 3 up to 7 digits. A hand-picked deck is played to its end instead.
- **Duel:** Two or more players see each number at the same moment, and the first right answer wins the point. The host sets how many points win.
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

The design uses the Barlow typeface, one accent colour and alarm-clock digits. All text is in [src/text/](./src/text/), one file per language. Colours are defined at the top of [src/index.css](./src/index.css), and those of the themes for sale in [src/themes/themes.css](./src/themes/themes.css). To add a theme, give it colours there, a price in [src/themes/themes.ts](./src/themes/themes.ts), among the light or the dark ones, and a name in every language. A test checks that it sets every colour with enough contrast. The sounds are made in the browser from the tones in [src/sound/sounds.ts](./src/sound/sounds.ts), with their prices in [src/sound/soundStyles.ts](./src/sound/soundStyles.ts). `/style` previews every theme and sound without buying it and, on the local dev server only, has a button that adds 100 coins. The colours of the types of game in Stats only follow whether a theme is light or dark. The page at `/style` shows every colour, button, icon and text style, with what each is for. It's for designers, only in English, and nothing links to it. Text up to 1.5rem uses the six sizes defined there, such as `--text-m`, and a test fails for any other. Describe a new colour or icon in [src/style/patterns.ts](./src/style/patterns.ts), or a test or the build fails. The playing screen keeps the header, with the deck ID and Quit in it, but leaves out the navigation, the language picker, the coins, the footer and the background, so little distracts from the number.

## Search & Link Previews

The site targets people looking for German numbers practice. Play a deck, Popular decks, My decks, Stats, the lobby and `/style` stay out of search results. Titles and descriptions are under `pages` in [src/text/](./src/text/), and the build writes them into one HTML file per page and language, with links to the same page in other languages. A new page also needs its address in [src/pages/address.ts](./src/pages/address.ts), and in `netlify.toml` and `public/sitemap.xml` for each language. The app shows whatever the address says: [src/pages/route.ts](./src/pages/route.ts) reads it and [src/pages/navigation.ts](./src/pages/navigation.ts) changes it. Shared decks have their own link preview and stay out of search results.

## Privacy

The page at `/privacy` and `/de/privacy` says what happens to visitors' data. Update it, and its date in [src/pages/Privacy.tsx](./src/pages/Privacy.tsx), before the site saves something new in the browser or contacts another service. A test fails when either changes.

## Usage Counter

The live site tells our server when someone opens a page, starts, finishes or quits a game, opens or finishes How it works, shares or saves a deck, copies a deck ID, or invites to or creates a lobby. The server adds one to that hour's total and stores nothing else: no visitor IDs, IP addresses, deck IDs, numbers or scores. Every possible event is listed in [src/usage/events.ts](./src/usage/events.ts), and the server refuses anything else. Previews and local copies aren't counted. Blockers and lost connections make the totals a little low.

To read them, open the `UsageObject` namespace in Cloudflare's dashboard under Durable Objects, choose Data Studio, and open the object named `all`. Hours are in UTC. For example, games per hour in the last day, shown in UTC-8:

```sql
SELECT datetime(hour, '-8 hours') AS local_hour, game, play, SUM(count) AS started
FROM usage
WHERE event = 'gameStarted' AND hour >= datetime('now', '-1 day')
GROUP BY hour, game, play
ORDER BY hour DESC;
```

## Listed Decks

`DecksObject` on our server keeps the listed decks with their counts, apart from the usage counter. [src/decks/publishing.ts](./src/decks/publishing.ts) has everything the site may send it. It stores no players, scores or names.

A hand-picked deck is listed only when its maker publishes it, because its ID holds the numbers someone typed. A generated deck's ID is only a random seed, so anyone who has played it, alone or in a race, can list it with a like. It's removed when nobody likes it any more. One visitor can list three a minute.

The browser only asks about or counts a deck it knows is listed, so the IDs of other decks never reach this part of the server. It knows from the link, which has `published` in it, from the list, or from the player's own like. Each browser counts each thing once, and never for its own decks. Replays and races don't count as started or finished. Someone determined can still fake counts, so the server limits how many one visitor can send, and nothing ranks players.

Daily decks have public totals too: finished first tries and likes. The browser sends only the day, never the deck's ID, and each total covers every ruleset. A day is listed once someone likes it. Finished games from before 0.24.0 aren't counted.

For what's popular today and this week, the server also keeps each deck's likes per day, in UTC, for the last seven days. Likes from before 0.23.0 count only for all time.

A random key in the maker's browser lets them take a deck down. To remove one yourself, open the `DecksObject` namespace in Cloudflare's Data Studio, and the object named `all`: `DELETE FROM decks WHERE id = '…'`.

To try it locally, run `npm run server` and `npm run dev`. Site previews can show the live server's decks, but not change them.

## Terminology

Use these words the same way in the code, the interface and the docs.

| Term | Meaning |
| --- | --- |
| **Prompt** | The spelled-out number shown on screen, such as `einundzwanzig`. |
| **Ruleset** | How numbers are spelled out, such as English (German rules), which players see as "English". |
| **Challenge** | One number in one ruleset. |
| **Deck** | An ordered list of challenges, either generated or hand-picked. Every game is played from a deck. Generated decks never run out; hand-picked decks hold up to 100 challenges. |
| **My decks** | The decks a player built or saved, kept with their names in this browser. |
| **Published deck** | A deck its maker made public, so it can appear under Popular decks and has counts. Its numbers can't change while it's published. |
| **Listed deck** | A deck that can appear under Popular decks and has counts: a published one, or a generated one while someone likes it. Used in the code only. |
| **Popular decks** | The listed decks in one language and the liked daily decks, by type of game: the first ten of all types together, or up to 50 of one. For all time, those with the most finished first tries, saves and likes come first; for today or this week, those with the most likes in that time. |
| **Deck counts** | A listed deck's public totals: first tries started, first tries finished, saves and likes. |
| **Like** | A thumbs up for a deck from someone who has played it. It lists a generated deck. Hand-picked decks can only be liked once they're published. There is no thumbs down. |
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
| **History** | The games saved in this browser, including replays and games that were quit. Players see it as "Games" in Stats. |
| **Pattern** | The row of symbols showing how each number went: fast (■), slow (◧) or retried (□). |
| **Round** | One attempt at one challenge. |
| **Game** | One play-through of a deck in one game mode, from first round to final result. |
| **Lobby** | Where players gather online before a live game. Its host creates it and shares its code. |
| **Lobby code** | The 4 characters that let friends join a lobby, such as `K7PQ`. Capitals don't matter. Not a deck ID. |
| **Host** | The member of a lobby who picks the deck, starts the game and can remove others. If the host leaves, someone else takes over. |
| **Spectator** | Someone in a lobby who watches instead of playing, for example on a big screen at a party. The host can be one. |
| **Race** | A live game in which everyone in a lobby plays the same deck at their own pace, with a shared leaderboard. Not a game mode: a race is played in one, such as Practice. |
| **Duel** | A live game in which everyone gets the same number at the same moment, and the first right answer wins the point. It's a game mode of its own, without a deck: the server picks the numbers. |
| **Point** | In a duel, what a player wins for one number. In any other game, what a score is made of. |
| **Theme** | A set of colours for the whole site. Everyone has light and dark; the others cost coins. In German, *Design*. |
| **Coin** | What a finished game earns, to spend in the store. Has no value outside the game. |
| **Sound** | A style for all the short sounds in a game. Everyone has the default, called "On"; the others cost coins. |
| **Store** | The dialog where coins buy themes and sounds. |
| **Usage counter** | Our own hourly totals of page visits, games and a few actions, without anything about who they came from. |
| **Visit** | One opening of a page, including moving to it within the site. Not a person: reloading counts again. |

We say *deck*, not *set*: "set" is also a common verb, a JavaScript type and a scoring unit in sports.

## Sharing & Competing

- **Share a deck** by link from the result screen, so others play exactly the same numbers. A shared game includes your score to beat, your grade and your pattern. Anyone can edit a link, so that score isn't proof.
- **Copy a deck's ID** by tapping it, or **play a deck** by typing in its ID or pasting a link, under **Decks**. A future daily deck's ID is refused until its day.
- **Build a deck** under **My decks** by typing any numbers, or add numbers from the result screen. It holds up to 100 in one language, and you can reorder, play and share it.
- **Save any deck**, such as one a friend sent, and give it a name. **My decks**, under **Decks** in the navigation, lists every deck you built or saved. Names stay in your browser. A deck you saved but didn't build shows its numbers only after your first try, so it isn't spoiled.
- **Like a deck** after playing it, alone or in a race, so others find it under **Popular decks** and can play the same numbers. Choose a type of game there, and today, this week or all time.
- **Publish a deck** you built, so others can find it under **Popular decks**. Everyone can see how often it was started, finished, saved and liked. Its name stays in your browser. To change or delete a published deck, take it down first, which deletes its counts.

## Playing With Friends

**Play with friends** creates a lobby, or joins one by its code, link or QR code. Everyone gives a name, and nobody needs an account. There is no list of open lobbies. While you're in one, the navigation on every other screen leads back to it, or lets you leave.

- **Lobby:** up to 50 players and 10 spectators, limits that only protect the server. Someone who loses the connection keeps their place for 2 minutes. A lobby ends 30 minutes after the last person disconnects, and always after a day.
- **Race:** the host picks any deck and starts. Everyone begins at the same moment and plays at their own pace, with the same rules and scoring as alone. The highest score wins, and of equal scores the one who finished first. Anyone who quits comes last. The host can end a race for everyone.
- **Decks:** every race gets a new deck unless the host picks one. A race counts as the recorded score like any first try, and the lobby marks players who have played the chosen deck before.
- **Duel:** the host picks how many points win: 3, 4, 6 or 10. With two players, 4 is a best of 7 and 6 a best of 11. Everyone gets 5 seconds plus 3 per digit for each number. If time runs out, nobody gets the point, and after five such numbers in a row the duel ends without a winner. If all others quit, the last player wins.
- **Secret numbers:** a duel's numbers are always new. The server makes each one when its round starts, so nobody can look ahead, not even the host.
- **Fair timing:** the time counts from when a number reaches each player. The server measures everyone's delay, allows up to half a second for it, and waits that long for a faster answer before giving the point.
- **Joining late:** someone who arrives during a race or duel watches it and can play in the next one.
- **Checked scores:** the browser judges answers at once, and the server judges them again with the same code. An answer more than 15 seconds late counts as given later.

## Development

Built with Vite, React and TypeScript. Needs Node 22.19 or a newer LTS version.

```sh
npm install
npm run dev      # start the local dev server
npm run server   # start the lobby server locally, at http://localhost:8787, for "Play with friends"
npm test         # run the tests
npm run build    # type-check and build to dist/
npm run preview  # serve the built site locally
```

The lobby server for live games is in [server/](./server/) and runs on Cloudflare Workers. [server/lobby.ts](./server/lobby.ts) has the rules of a lobby, [server/duel.ts](./server/duel.ts) those of a duel, and [src/live/protocol.ts](./src/live/protocol.ts) the messages it exchanges with the site. Its settings are in [wrangler.jsonc](./wrangler.jsonc). To try a lobby on phones in the same network, run `npm run server -- --ip 0.0.0.0` and `npm run dev -- --host`.

## Deployment

Netlify hosts the site and reads its settings from [netlify.toml](./netlify.toml). Merging to `main` runs the tests, builds the site and puts it live. If a test or the build fails, the live site stays as it was. Each pull request gets its own preview link.

Cloudflare hosts the lobby server at `live.numdecode.workers.dev`, and deploys it from `main` too. The two finish at different times. If a change means an older site or server would misunderstand the other, raise `PROTOCOL_VERSION` in [src/live/protocol.ts](./src/live/protocol.ts): players are then asked to reload. Previews of the site use the live server.

## Status & Backlog

Practice, Time Attack and Endless are playable, alone or as a race with friends, and Duel with friends. Playing alone runs entirely in the browser. Only lobbies and popular decks need the server, which also keeps the usage counter.

See [BACKLOG.md](./BACKLOG.md) for planned work and what's next.
