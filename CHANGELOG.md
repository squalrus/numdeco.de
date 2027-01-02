# Changelog

User-visible changes, newest first. Follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format and [semver](https://semver.org/) versioning.

## [1.5.0] — 2027-01-02

### Added

- **Touchtone, a new sound in the store.** It sounds like a push-button phone, for 45 coins. Each key plays its own pair of tones, the ones real phones use, with Clear as the star key and Enter as the hash key in duels. The countdown rings, a game starts with an answering machine's beep, a wrong answer is a busy line, and a game ends with a tune played on the keys. (`src/sound/sounds.ts`, `src/sound/soundStyles.ts`, `src/entry/DigitEntry.tsx`, `src/live/DuelScreen.tsx`, `src/text/`)

## [1.4.1] — 2027-01-02

### Fixed

- **The installed app's bars match the theme.** A phone's bars around the page take the background colour of the chosen theme, in the installed app and in browsers that colour them. They used to stay light, whatever the theme. Without a chosen theme, they follow the device's light or dark setting. The splash screen stays light, because its colour comes from the manifest, which can't know the theme. (Ref R118, issue #52; `index.html`, `scripts/pageHtml.ts`, `src/themes/currentTheme.ts`)

## [1.4.0] — 2027-01-02

### Added

- **A sound for the start of a game.** After the beeps for 3, 2 and 1, a longer one marks the moment the first number appears, in games, races and duels. Each sound from the store has its own. It isn't played between a duel's numbers, which have no beeps either, or for someone who arrives after the start. (Ref R117; `src/sound/sounds.ts`, `src/game/useStartSound.ts`, `src/game/GetReady.tsx`, `src/live/RaceScreen.tsx`, `src/live/DuelScreen.tsx`)

## [1.3.0] — 2027-01-01

### Added

- **Saved data in the menu.** A dialog lists what this browser has saved, such as games, coins and the name used in lobbies, and a red button clears it after asking. The theme and sound in use stay, but coins and what they bought go. Public totals that already counted a play or like don't change, so a daily deck played again after clearing is counted again. (Ref R116; `src/settings/SavedData.tsx`, `src/settings/clearSaved.ts`, `src/shell/MenuButton.tsx`)
- **A red button** for deleting something, also on the designers' page, `/style`. (Ref R116; `src/index.css`, `src/style/patterns.ts`)

### Changed

- **The privacy page** says in both languages how to clear what the browser saves, and what clearing doesn't change. (Ref R116; `src/text/`)

## [1.2.12] — 2027-01-01

### Changed

- **Every daily deck in one list.** The Daily page lists the days with the newest first, in place of a calendar that showed one month at a time. Older days are added while scrolling, or with **Show older days**, back to December 2026. Going back from a day's deck leads to the same place in the list. **What the symbols mean** is now above the days. (Ref R120, issue #53; `src/daily/DailyScreen.tsx`, `src/daily/DaysLegend.tsx`, `src/pages/navigation.ts`)
- **Daily decks look the same everywhere.** Days on the Daily page and the home screen use the tiles from Stats, so they also show the grade, and whether the game was quit. (Ref R120, issue #53; `src/daily/DayTile.tsx`, `src/results/PlayedTile.tsx`)
- **Recent daily decks on the home screen.** It shows the four days before today, newest first, instead of five with today, which has its own card above them. (Ref R120; `src/daily/DailyCards.tsx`)
- **Everyone's plays and likes load month by month.** The page asks the server for a month only once its days are in the list. (Ref R120; `src/daily/useMonthCounts.ts`)

### Removed

- **Days that aren't open yet**, which the calendar showed without a deck. (Ref R120; `src/daily/DailyScreen.tsx`)
- **The old day tile** on the designers' page, `/style`. (Ref R120; `src/style/StylePage.tsx`)

## [1.2.11] — 2027-01-01

### Added

- **More tiles in Stats.** They show how many games you've played, in total and of each type, and your overall grade: the grade for the average of your first tries of daily decks and Practice. (Ref R102; `src/results/StatCards.tsx`, `src/results/progress.ts`)
- **Daily deck scores.** A line chart has a dot for the first try of each of the last 30 daily decks. A past deck played later shows on its own day. The scale always goes up to 1,800, because no daily deck can give more than 1,746 points. (Ref R102; `src/results/DailyScoresGraph.tsx`, `src/results/DayGraph.tsx`)
- **Duels won and lost.** A chart of the last 30 days shows wins above the line and losses below it. Duels you quit don't count. (Ref R102; `src/results/DuelsGraph.tsx`)
- **Your grades.** A chart shows the share of games with each grade. (Ref R102; `src/results/GradesGraph.tsx`)
- **Fast, slow or retried.** A chart shows the share of numbers that went each way in first tries. (Ref R102; `src/results/SpeedGraph.tsx`)

### Changed

- **One graph for each day.** Day by day shows the last 30 days and switches between games, right first time, time per number and best score. It replaces three graphs, one of which went by week. Practice counts like any other type. (Ref R102; `src/results/DaysGraph.tsx`)
- **Totals go on after 200 games.** The browser now keeps running totals of games, numbers solved and time played, which start from the games it still has. The privacy page says so in both languages. (Ref R102; `src/results/totals.ts`, `src/App.tsx`, `src/text/`)
- **Duels count towards numbers solved and time played.** A duel adds the numbers you got right and the time you took to answer. The time of earlier duels was never saved. (Ref R102; `src/results/totals.ts`, `src/live/LobbyRoom.tsx`)
- **Daily decks in Stats.** The share of days played takes the place of the current run, because past days can be played at any time. The longest run stays. (Ref R102; `src/results/DailyDays.tsx`)

### Removed

- **Numbers missed most** in Stats. (Ref R102; `src/results/NumberStats.tsx`)

## [1.2.10] — 2027-01-01

### Changed

- **Games and personal bests in Stats are tiles.** Each shows its score, grade and a square for each number, with two in a row on most phones and more in wider windows. Pressing one opens its deck's page. Phones now show the squares and their explanation too. A duel shows its result and number of players, but not how many points it was played to. The calendar and the home screen keep their own tiles for now. (Ref R119, issue #53 (part); `src/results/PlayedTile.tsx`, `src/results/StatsScreen.tsx`, `src/results/RunPattern.tsx`)
- **Everyone's plays and likes on daily decks in Stats.** They take the place of the time and accuracy, which still show if the server can't be reached. For this, Stats asks the server for the totals of each month with a daily deck among the player's games. The privacy page says so in both languages. (Ref R119; `src/results/StatsScreen.tsx`, `src/daily/useMonthCounts.ts`, `src/text/`)
- **The designers' page.** `/style` shows the new tile in all its states, with a proposal for the calendar. (Ref R119; `src/style/PlayedTiles.tsx`, `src/style/StylePage.tsx`)
- **Backlog.** Adds matching the installed app's colors to the theme (Ref R118, issue #52) and an easier way to browse past days (Ref R120, issue #53). They don't ship here. (`BACKLOG.md`)

### Removed

- **The View button in Stats.** The whole tile opens the deck instead. (Ref R119; `src/results/StatsScreen.tsx`, `src/text/`)
- **The ruleset on games in Stats.** A deck's page still has it, and personal bests show it when they span more than one. (Ref R119; `src/results/StatsScreen.tsx`)

## [1.2.9] — 2027-01-01

### Changed

- **Backlog.** Adds showing and clearing saved data in the menu (Ref R116) and a sound of its own for the start of a game (Ref R117). They don't ship here. (`BACKLOG.md`)

### Fixed

- **The navigation stays in view on phones after an accidental zoom.** Zooming in slightly, up to 1.5 times, moved the bar at the bottom below the edge of the screen. It now fits itself to the part of the page that's visible. During a larger zoom it's left alone, so it can still be enlarged. (Ref R115, issue #49; `src/shell/followZoom.ts`, `src/shell/SiteNav.tsx`)
- **No accidental zoom from the navigation or the keypad.** Two fingers on either no longer zoom the page. Everything else can still be zoomed, including the number. (Ref R115, issue #49; `src/shell/SiteNav.css`, `src/entry/DigitEntry.css`)

## [1.2.8] — 2027-01-01

### Added

- **What the symbols mean.** A button below the calendar opens a dialog that explains each kind of day, the small squares, and the counts of plays and likes. It takes the place of the legend, which was cramped on phones and hidden from screen readers. (`src/daily/CalendarLegend.tsx`, `src/daily/Calendar.tsx`, `src/text/`)

### Changed

- **Plays and likes show whether you're one of them.** The icon beside each count is an outline until you've played or liked the deck in this browser, then it's filled in and green. Before, likes were always green. Screen readers hear it too. (`src/daily/Likes.tsx`, `src/daily/DayTile.tsx`, `src/results/DeckCard.tsx`, `src/shell/icons.tsx`)
- **Counts on the home screen.** The last five days use the calendar's tiles, with everyone's plays and likes. For this, the home screen asks the server for the totals of one or two months. The privacy page says so in both languages. (`src/daily/DailyCards.tsx`, `src/daily/useMonthCounts.ts`, `src/pages/Privacy.tsx`, `src/text/`)
- **Likes show at zero.** Daily decks nobody likes yet show 0, as plays already did. Both stay hidden while the server can't be reached. (`src/daily/Likes.tsx`, `src/daily/DayTile.tsx`)
- **A tighter picture to share.** The picture of a score has less empty space and is as tall as what's on it, instead of always square. (`src/share/scorePicture.ts`)
- **The designers' page.** `/style` has its navigation at the side and uses the width of a desktop window. It adds likes and plays, day tiles, mode cards, menu rows and the symbol-only header button, and corrects outdated samples. (`src/style/`)
- **Backlog.** Adds keeping an accidental zoom from moving the phone navigation (Ref R115, issue #49). It doesn't ship here. (`BACKLOG.md`)

### Removed

- **An unused icon**, the arrow pointing down. (`src/shell/icons.tsx`)

## [1.2.7] — 2026-12-31

### Changed

- **More space on the duel screen.** Between a duel's numbers, the result, the number, its digits and the players are spread out where the window has room, instead of sitting close together at the top. With five or more players, in low windows and on the big screen for spectators, it's as before. (Ref R114; `src/live/Live.css`)

## [1.2.6] — 2026-12-31

### Changed

- **Everything secondary is in the menu.** It now has the number language, About, What's new with the version, Privacy, reporting an issue, GitHub and the publisher, each with an icon. Sound and theme are back in the header on every screen, beside the coins. (Ref R112; `src/shell/MenuButton.tsx`, `src/shell/Shell.tsx`, `src/settings/RulesetPicker.tsx`, `src/shell/icons.tsx`)
- **Backlog.** Adds more vertical spacing on the duel screen between numbers (Ref R114). It doesn't ship here. (`BACKLOG.md`)

### Removed

- **The footer.** Its links are in the menu, which leaves more room on phones. (Ref R112; `src/shell/Shell.tsx`, `src/shell/Shell.css`)

## [1.2.5] — 2026-12-31

### Added

- **A menu.** One button in the header opens a menu with the settings, Sound and Theme, each with its name and what it's set to, and the links to About, What's new, Privacy, reporting an issue and GitHub. (Ref R112; `src/shell/MenuButton.tsx`, `src/shell/Menu.css`, `src/sound/SoundButton.tsx`, `src/themes/ThemeButton.tsx`)

### Changed

- **A lighter header and footer.** Sound and theme are only in the header while playing. The footer keeps Privacy, the publisher and the version. (Ref R112; `src/shell/Shell.tsx`, `src/shell/Shell.css`)
- **GitHub is asked less often.** The browser gets the number of stars from GitHub when the menu is opened, not on every visit. The privacy page says so in both languages. (Ref R112; `src/shell/MenuButton.tsx`, `src/text/`)

## [1.2.4] — 2026-12-31

### Changed

- **Back to home.** The button at the end of a game was called "Change mode" ("Modus wechseln" in German). It always led to the home screen, and now says so, like the same button elsewhere. (Ref R95, issue #43; `src/game/ResultScreen.tsx`, `src/text/`)

## [1.2.3] — 2026-12-31

### Changed

- **10 seconds between a duel's numbers.** The next number always comes 10 seconds after the last one ended, including the reveal, so everyone can get ready. Before, it took 4.6 to 6.5 seconds, depending on the number of players. The start of a duel, the result after its last number, and races are as before. (Ref R104; `src/live/duel.ts`, `server/duel.ts`, `src/live/DuelScreen.tsx`)
- **Backlog.** R102 is now a review of the whole Stats page, and R113 is about removing replays instead of labelling them. Neither ships here. (`BACKLOG.md`)

## [1.2.2] — 2026-12-31

### Changed

- **Quit daily decks count as played.** Quitting a daily deck after the first answer uses up the first try, so it now adds to the deck's public count too, once per browser, alone or in a race. A game cancelled before the first answer still counts nowhere. Games quit before this version aren't added. (`src/App.tsx`, `src/daily/dayLikes.ts`)
- **Played instead of finished.** The calendar and daily deck cards now say how many played a deck. The privacy page explains what counts, in both languages. (`src/daily/`, `src/results/DeckCard.tsx`, `src/text/`)

## [1.2.1] — 2026-12-31

### Removed

- **Popular decks.** The list is gone, because daily decks took most of its places and the calendar now shows their counts. `/popular-decks` leads to Daily. (Ref R101; `src/App.tsx`, `src/pages/address.ts`, `netlify.toml`, `src/results/DayGraph.css`)
- **Likes for Practice, Time Attack and Endless decks.** Only daily decks can be liked now. Older links with `published` in them still open their deck, and the server refuses the ID of any deck. (Ref R101; `src/daily/useLikes.ts`, `src/share/links.ts`, `server/index.ts`, `wrangler.jsonc`)
- **Stored likes and counts of those decks.** The server deletes them when it starts, with the likes per day behind "today" and "this week". The browser deletes its list of them the next time the site opens. Daily decks keep all their likes and finished counts. The privacy page is shorter in both languages. (Ref R101; `server/DecksObject.ts`, `src/daily/sending.ts`, `src/text/`)

### Changed

- **Code for daily decks' counts.** It's all in `src/daily/` now. (Ref R101; `src/daily/dayCounts.ts`, `src/daily/sending.ts`, `src/daily/unsent.ts`, `src/daily/Likes.tsx`)

## [1.2.0] — 2026-12-31

### Added

- **Everyone's counts in the calendar.** Each day shows how many players finished its deck on their first try, and how many like it. The days are taller to make room. From 10,000 on, they show thousands, such as 12k. (Ref R100; `src/daily/Calendar.tsx`, `src/daily/DayTile.tsx`, `src/daily/dayLikes.ts`)
- **Finished count on daily decks.** A daily deck's card shows how many finished it beside its likes, on the home screen, on Daily, on its own page and after a game. (Ref R100; `src/results/DeckCard.tsx`, `src/decks/useLikes.ts`)
- **A month's counts in one request.** `GET /decks?month=2026-12` returns each day's totals. The privacy page mentions it in both languages. (Ref R100; `server/index.ts`, `server/DecksObject.ts`, `src/decks/publishing.ts`, `src/text/`)

## [1.1.5] — 2026-12-31

### Changed

- **Daily in place of Decks.** The navigation now leads to Daily, which has today's deck at the top and the calendar below. It's at `/daily`, and `/past-days` leads there. **Play today** opens the deck's own page directly. Nothing links to Popular decks any more. (Ref R99; `src/daily/Calendar.tsx`, `src/shell/SiteNav.tsx`, `src/App.tsx`, `src/pages/address.ts`, `netlify.toml`, `public/sitemap.xml`)

## [1.1.4] — 2026-12-31

### Removed

- **Building and publishing decks.** My decks is gone, and so is publishing a deck or taking it down, because few players used them. Links to hand-picked decks still work, and `/my-decks` leads to the home screen. Popular decks now has only daily decks and ones the game made. (Ref R98; `src/App.tsx`, `src/decks/`, `src/game/ResultScreen.tsx`, `netlify.toml`)
- **Saved and published hand-picked decks.** The browser deletes the decks a player built the next time the site opens. The server deletes the published ones with their counts, and refuses the ID of any hand-picked deck. The privacy page says so in both languages. (Ref R98; `src/decks/publishedDecks.ts`, `src/decks/publishing.ts`, `server/DecksObject.ts`, `server/index.ts`, `src/text/`)

### Changed

- **Backlog.** Adds showing that a shared replay was a replay (Ref R113, issue #45). (`BACKLOG.md`)

## [1.1.3] — 2026-12-31

### Removed

- **Playing a deck by its ID.** The page to type an ID or paste a link is gone, because few players needed it. Opening a shared link works as before, and `/play-deck` leads to the home screen. (Ref R97; `src/App.tsx`, `src/pages/address.ts`, `src/share/links.ts`, `netlify.toml`)
- **Copying a deck's ID.** The button in the header while playing is gone, since an ID can't be entered anywhere now. Sharing a deck sends its link. The usage counter no longer counts copied IDs. (Ref R97; `src/game/PlayScreen.tsx`, `src/shell/Shell.css`, `src/usage/events.ts`)

## [1.1.2] — 2026-12-31

### Changed

- **Plainer descriptions.** Search results, link previews and the About page no longer say "free", or "kostenlos" in German, and call Num Decode a game about reading German numbers. (Ref R111; `src/text/en.ts`, `src/text/de.ts`)

## [1.1.1] — 2026-12-31

### Changed

- **A cleaner home screen.** The large name and the web address are gone, because the logo above already says them. What the game is about is now the heading, and the decks and modes start higher up. (Ref R110; `src/game/StartScreen.tsx`, `src/game/Start.css`)

## [1.1.0] — 2026-12-31

### Added

- **A sound for 3, 2, 1.** Each of the last three seconds before a game has a short sound, in every sound style, so you can start on time without watching the digits. Races and duels have it too. It's silent while sound is off. (Ref R94, issue #42; `src/sound/sounds.ts`, `src/game/GetReady.tsx`)

### Fixed

- **No late sounds.** If the browser holds sound back, such as after a reload, sounds that would come more than half a second late are skipped instead of all playing at the next press. (`src/sound/sounds.ts`)

## [1.0.14] — 2026-12-31

### Changed

- **Replays keep the deck's order.** Playing a deck again shows its numbers in the same order as the first try. Before, a replay shuffled numbers of the same length. Daily decks, races and duels already gave every player the same numbers in the same order, so now every game of a deck is equal for everyone. The first try is still the only one that counts. (Ref R93, issue #41; `src/App.tsx`, `src/game/game.ts`, `src/decks/replay.ts`)
- **Backlog.** Adds a cleaner home screen (Ref R110), plainer descriptions (Ref R111) and a review of the menu and footer (Ref R112). (`BACKLOG.md`)

## [1.0.13] — 2026-12-31

### Added

- **Cancelled games in the usage counter.** They have a total of their own, `gameCancelled`, beside games started, finished and quit. The privacy page says so in both languages. (Ref R109; `src/usage/events.ts`, `src/App.tsx`, `src/text/`)

### Changed

- **Races and duels can be cancelled too.** Stopping one before your first answer is no longer saved as quit, and a race doesn't use up the first try of its deck. After one answer, even a wrong one, it's quit, as in games alone. (Ref R109; `src/App.tsx`, `src/live/LobbyRoom.tsx`, `server/duel.ts`)

## [1.0.12] — 2026-12-31

### Changed

- **An icon for finished.** Popular decks show how many finished a deck as a tick in a circle and a number, like the thumbs up for likes. Screen readers still get the word. (Ref R108; `src/shell/icons.tsx`, `src/decks/Likes.tsx`, `src/decks/PopularDecksScreen.tsx`)

## [1.0.11] — 2026-12-31

### Fixed

- **Finished games and likes that got lost.** If one doesn't reach the server, the browser keeps it and sends it again when it's back online or the site is next opened, for up to 30 days. Each message has a random code of its own, which the server remembers for 30 days, so one that arrives twice counts once. (Ref R107; `src/decks/unsent.ts`, `src/decks/publishedDecks.ts`, `src/daily/dayLikes.ts`, `src/decks/publishing.ts`, `server/DecksObject.ts`)

### Changed

- **Privacy page.** Explains what the browser keeps to send again, and the random codes, in both languages. (`src/pages/Privacy.tsx`, `src/text/`)

## [1.0.10] — 2026-12-31

### Changed

- **Races count as finished.** Someone whose first try of a daily or listed deck is in a race now adds to how many finished it, once per browser. Before, the race used up their first try without counting. Races finished before this version aren't added. (Ref R106; `src/App.tsx`)
- **Privacy page.** Says that races count too, in both languages. (`src/pages/Privacy.tsx`, `src/text/`)

## [1.0.9] — 2026-12-31

### Changed

- **Quitting before the first answer.** It now only cancels the game: the usage counter no longer counts it as quit. As before, nothing is saved, and the first try is still there. After one answer, even a wrong one, it's a try and saved as quit. (Ref R105; `src/App.tsx`)
- **Backlog.** Adds the replays' order (Ref R93), sounds for the countdown (Ref R94), a clearer button after a game (Ref R95), syncing devices (Ref R96), turning Decks into Daily (Ref R97 to Ref R101), Practice in the totals (Ref R102), a chart of the usage counter (Ref R103) and a longer countdown before duels (Ref R104). (`BACKLOG.md`)

## [1.0.8] — 2026-12-30

### Changed

- **More daily decks under Popular decks.** For all time, a daily deck is listed once someone has finished it, not only while someone likes it. Today and this week still go by likes. (`server/DecksObject.ts`)
- **Likes count for more.** For all time, a like now weighs as much as three finished first tries. (`src/decks/publishing.ts`, `server/DecksObject.ts`)
- **Room for other decks.** Of the ten decks of all types, at most three are daily ones, unless there are too few others. (`src/decks/PopularDecksScreen.tsx`)

## [1.0.7] — 2026-12-30

### Changed

- **Recent daily decks.** On the home screen, they now look like the days in the calendar, and also have a tiny square per number. (`src/daily/DayTile.tsx`, `src/daily/DailyCards.tsx`)
- **More space in the calendar.** The date stands apart from the score and squares below it. (`src/daily/DayTile.css`)

## [1.0.6] — 2026-12-30

### Added

- **Patterns in the calendar.** Each day you've played has a tiny square per number: green for fast, red for retried, and for slow the colour of the text, which is white in dark themes and dark in light ones. Screen readers get the counts. Days whose details are no longer saved show only the score. (Ref R92, issue #37; `src/daily/Calendar.tsx`, `src/daily/Calendar.css`)

## [1.0.5] — 2026-12-30

### Changed

- **Squares in shared messages.** They're now 🟩 fast, ⬜ slow and ❌ retried, which are the same size in every app. The old symbols had uneven shapes. When a picture of the score goes along and has room for them, which it does for up to 40 numbers, the message leaves them out. (Ref R91, issue #38; `src/results/pattern.ts`, `src/share/shareText.ts`, `src/share/ShareButton.tsx`)

## [1.0.4] — 2026-12-30

### Added

- **Vibration.** Touching the keypad gives a short vibration on phones that support it, which iPhones don't. Turning sound off also turns this off. (Ref R90, issue #39; `src/entry/vibrate.ts`, `src/entry/DigitEntry.tsx`)

### Changed

- **Key sounds you can hear.** The sound of a key is louder and longer in every style, those in the store included. Before, they were easy to miss on a phone's speaker. (Ref R90; `src/sound/sounds.ts`)

## [1.0.3] — 2026-12-30

### Fixed

- **Missed taps on the keypad.** On touch screens, a tap that slid a little was lost, and when two thumbs overlapped, both digits were. A tap now counts as soon as the finger lands. (Ref R89, issue #39; `src/entry/DigitEntry.tsx`)
- **A slow first tap.** Setting up sound held up the first digit after opening the site by about a tenth of a second. That now happens on an earlier press, such as on Play. (Ref R89, issue #39; `src/sound/sounds.ts`, `src/main.tsx`)

## [1.0.2] — 2026-12-30

Nothing changes for players.

### Added

- **MIT license.** Anyone may now use, change and share the code. (`LICENSE`, `package.json`)

### Changed

- **README.** Has a table of what the site is built with and where each part is managed, an overview of the folders, and links to the other documents. The section about the status is gone, now that the game has launched. (`README.md`)
- **Backlog.** Adds the missed first key press (Ref R89), vibration (Ref R90), the squares in shared messages (Ref R91) and patterns in the calendar (Ref R92). (`BACKLOG.md`)

## [1.0.1] — 2026-12-30

### Fixed

- **Links missing from shared messages.** On phones, some apps left out the link when a lobby, deck or score was shared. It's now part of the message. (`src/share/ShareButton.tsx`)

## [1.0.0] — 2026-12-30

The launch. The game is the same as in 0.28.0; only the version number changes.

## [0.28.0] — 2026-12-30

New rules for duels, and the lobby gets the look of the other screens.

### Added

- **Reveal after each number of a duel.** Everyone's answers appear one by one, from the bottom up, with a longer pause before the best. The deciding number is revealed too, before the winner is named. (`src/live/DuelScreen.tsx`, `src/live/duel.ts`)
- **Patterns for duels.** Each player gets a square per number: the fastest right answer, a slower right one, or a wrong or missing one. Stats shows the pattern of new duels on wide screens; older ones have none. (`src/live/DuelScreen.tsx`, `src/results/history.ts`, `src/results/StatsScreen.tsx`)

### Changed

- **Everyone finishes each number of a duel.** Each player has 20 seconds and one answer, and the fastest right one gets the point. A wrong answer no longer ends the number for others, and nobody sees who was right before the reveal. A duel without a winner now ends after five numbers in a row that nobody answered. (`server/duel.ts`)
- **Lobby.** The host chooses from cards like those on the home screen. The chosen game has a card of its own above the players, with the Start button and, for a duel, the points to win. (`src/live/LobbyRoom.tsx`, `src/live/GamePicker.tsx`, `src/live/GameCard.tsx`, `src/game/ModeCard.tsx`)
- **Clearer words.** "Start" instead of "Start the race", "Play instead" and "Watch instead" for switching roles, and "game" instead of "race" on the screens of a live game. (`src/text/`)
- **New message version.** `PROTOCOL_VERSION` is 3, so anyone in a lobby during the release is asked to reload. The server drops a duel saved by the older version. (`src/live/protocol.ts`, `server/LobbyObject.ts`)
- **Privacy page and README.** Both match the changes above. (`src/text/`, `README.md`)

### Removed

- **Another deck.** A lobby no longer plays the host's own decks or a deck by its ID, only new decks, the daily deck and duels. (`src/live/DeckPicker.tsx`)

## [0.27.0] — 2026-12-30

A sweep of the look and feel of every screen except the lobby.

### Added

- **Countdown before every game.** Games played alone, replays too, now start with the "Get ready" countdown of a race. The first number stays hidden and the clock starts after it. Quitting during it doesn't use up the first try. (`src/game/GetReady.tsx`, `src/App.tsx`)
- **A page for every deck.** It looks the same before and after playing: a card with the score or an offer to play, and buttons to share and like. (`src/decks/DeckScreen.tsx`)
- **Headings before a game.** The pages of decks and game modes have a title and a line of help. (`src/decks/PageHeading.tsx`, `src/game/ReadyScreen.tsx`)
- **A picture of the score.** Where the browser can share files, sharing a score includes one, drawn in the player's theme. Nothing is uploaded to our server. (`src/share/scorePicture.ts`)
- **Fantasy sound.** A harp, and a fanfare at the end of a game that is far too long on purpose. (`src/sound/sounds.ts`)
- **Report an issue.** A link in the footer leads to GitHub, with a form for bugs and one for suggestions. The footer also names Squalrus Games. (`src/shell/Shell.tsx`, `.github/ISSUE_TEMPLATE/`)

### Changed

- **One card for decks.** The home screen, the result, the deck's page and the game modes share it, with the main button inside. The grade is in a row with the time and accuracy, and past days have a card of their own. (`src/results/DeckCard.tsx`, `src/results/ScoreSummary.tsx`, `src/daily/DailyCards.tsx`)
- **Games in Stats have a View button.** It opens the deck's page, instead of expanding the row. (`src/results/StatsScreen.tsx`)
- **Likes.** Counts are green, on cards as in Popular decks. A deck is liked on its page or the result screen, and no longer from the home screen or after a race. (`src/decks/Likes.tsx`)
- **Popular decks come first.** Decks in the navigation opens them, and they're the first of the three pages. (`src/decks/DecksHeading.tsx`, `src/shell/SiteNav.tsx`)
- **Store.** Themes are shown as badges in their own colours, each beside its price, in columns on wide screens. The player's coins stay in sight. The coin shows ¤ instead of a 1, and is gold. (`src/store/`)
- **Sound previews are one tone.** Turning sound off also ends one that is still playing. (`src/sound/`)
- **Clearer words.** "Home" instead of "Start", "Try three numbers" at the end of How it works, and a Play button on each game mode. How it works is always a plain link before a game, so the browser no longer saves whether it was seen. (`src/text/`, `src/game/StartScreen.tsx`)
- **Lobby codes.** The field takes only four characters, also from a pasted link. (`src/live/LobbyForm.tsx`)
- **Popular decks no longer count saves.** They're ranked by finished first tries and likes. The server still sends older pages a count of zero, so they keep working. (`server/DecksObject.ts`, `src/decks/publishing.ts`)
- **`/style`.** Has navigation and sections that fold, and shows the cards and store rows. (`src/style/`)
- **Privacy page and README.** Both match the changes above, and the README is shorter and corrected. (`src/text/`, `README.md`)

### Fixed

- **The question mark in How it works.** Its icon was missing the dot. (`src/shell/icons.tsx`)

### Removed

- **Saving decks, and adding numbers to a deck from a result.** Decks are built by typing numbers. Decks saved from others earlier no longer show in My decks; decks a player built do. (`src/decks/`)
- **Toot sound.** It was too close to Frog. Whoever bought it has Fantasy instead. (`src/sound/soundStyles.ts`)
- **Leftovers.** The button on `/style` that added coins, and styles and components nothing used.

## [0.26.1] — 2026-12-30

Nothing changes for players.

### Changed

- **Tests that say more.** Every test file was reviewed, and most tests earn their place. (Ref R88)
  - The style test no longer fixes which files use a colour or size, and the changelog test no longer fixes an entry's wording. (`src/style/style.test.tsx`, `src/changelog/changelog.test.tsx`)
  - The check that the server accepts what the site sends now runs after every usage test. (`src/usage/usage.test.tsx`)
  - The old single-challenge ID is now in the list of rejected IDs. (`src/decks/ids.test.ts`)
- **Faster tests.** Lobby tests reconnect after 20 ms instead of 3 s, and the usage limit test sends its requests at once. (Ref R88; `src/live/live.test.tsx`, `server/usage.test.ts`)

### Fixed

- **Theme tests on Windows.** Two failed because of line ends. (Ref R88; `src/themes/themes.test.tsx`)
- **Tests that couldn't fail.** The lobby test for final closings ended before a reconnection could happen, and the sharing test accepted any result instead of checking the score in the link. (Ref R88; `src/live/live.test.tsx`, `src/share/sharing.test.tsx`)

### Removed

- **Four tests that added nothing.** (Ref R88)
  - "gives the same challenges in any order": the replay tests read decks out of order. (`src/decks/deck.test.ts`)
  - "a new deck gets its own seed": the test of random seeds covers it. (`src/decks/deck.test.ts`)
  - "playing goes on past ten numbers": a replay test plays 25. (`src/decks/myDecks.test.tsx`)
  - "every slide has its own title": it only compared wording. (`src/intro/Intro.test.tsx`)
- **Leftovers.** A title for Popular decks that nothing showed, and an icon that no page used. (`src/text/`, `public/favicon-32.png`)

## [0.26.0] — 2026-12-30

### Added

- **Coins.** Every finished game earns one coin, including replays, races and duels. A game that was quit earns none. From the first one on, a button in the header shows them, except while playing. Finished games still in the browser's history count too. Coins stay in the browser and can't be bought. (Ref R83; `src/store/coins.ts`, `src/store/CoinButton.tsx`, `src/App.tsx`)
- **Store.** Coins buy themes and sounds, and buying one also switches to it. (Ref R83; `src/store/`)
- **15 themes.** Eight light and seven dark ones, from 5 to 50 coins. A test checks that each has enough contrast. After the first purchase, the theme button opens a choice of all the player's themes instead of switching between light and dark. (Ref R83; `src/themes/`)
- **Ten sounds.** From a marimba to a UFO, for 5 to 60 coins. Each can be heard before it's bought. After the first purchase, the sound button opens a choice of off, on and the player's sounds. (Ref R83; `src/sound/`)
- **Previews for designers.** `/style` shows every theme and plays every sound. On the local dev server, it can also add coins. (`src/style/StylePage.tsx`)

### Changed

- **Dialogs share one component.** The language picker uses it too, and dialogs are only on the page while they're open. While one is open during a game, keys no longer reach the answer. (`src/shell/Dialog.tsx`, `src/settings/RulesetPicker.tsx`, `src/entry/DigitEntry.tsx`)
- **Privacy page.** Lists coins and purchases among what the browser saves, in both languages. (`src/text/`, `src/pages/Privacy.tsx`)
- **README.** Describes coins, the store, themes and sounds, and defines the terms. (`README.md`)

## [0.25.0] — 2026-12-30

### Added

- **Progress by week.** A graph shows how many numbers you got right first time, or your time per number, for each of the last 12 weeks. Only first tries count. (Ref R85; `src/results/ProgressGraph.tsx`, `src/results/progress.ts`, `src/results/DayGraph.tsx`)
- **Which numbers are hard.** See how often you got numbers of each length right first time, and the five you missed most. Only first tries count. (Ref R85; `src/results/NumberStats.tsx`, `src/results/progress.ts`)
- **Daily decks in a row.** Your current and longest run. Playing a missed day's deck later fills the gap. (Ref R85; `src/results/DailyRuns.tsx`, `src/results/progress.ts`)

### Changed

- **History is now Stats.** The numbers come first and the list of games last, under its own heading. The page is at `/stats`, with a new icon, and `/history` leads there. Visits are still counted under the old name. (Ref R85; `src/results/StatsScreen.tsx`, `src/pages/address.ts`, `src/shell/`, `src/text/`, `netlify.toml`)
- **Alarm clock digits in Stats.** The main numbers and every game's score use the game's number font, now with a decimal point or comma. (Ref R85; `src/display/`, `src/results/`)
- **Games in the list are easier to tell apart.** Each has a corner in its type's colour, as in Popular decks, and duels look like the other games. (Ref R85; `src/results/StatsScreen.tsx`, `src/results/StatsScreen.css`, `src/results/DayGraph.css`)
- **README.** Describes Stats and defines the term. (`README.md`)

## [0.24.0] — 2026-12-30

### Added

- **Finished count for daily decks.** Popular decks shows how many people finished each daily deck, as it does for other decks. Only a first try counts, not replays or races. The browser sends only the day, and finished games from before this version aren't counted. They also count towards a daily deck's place in the list. (`src/App.tsx`, `src/daily/dayLikes.ts`, `src/decks/publishing.ts`, `server/`)

### Changed

- **Popular decks are easier to scan.** Every card has the same layout, with the deck's place in the game's number font and a corner in its type's colour, which the filter buttons share. The more popular a deck is, the wider its card, down to one least width from 15th place. All types together make one top ten; a single type still lists up to 50. Hand-picked decks no longer show how long their numbers are. (Ref R86; `src/decks/PopularDecksScreen.tsx`, `src/decks/MyDecks.css`, `src/results/DayGraph.css`)
- **Likes in the list.** They show as a thumbs up and a number, always in the same place. (Ref R86; `src/decks/PopularDecksScreen.tsx`)
- **Large counts are easier to read.** They have separators, such as 12,000 in English and 12.000 in German. (`src/text/`, `src/daily/DailyPanel.tsx`)
- **Privacy page.** Explains what finishing a daily deck sends, in both languages. (`src/text/`)
- **README and CLAUDE.md.** Describe the public totals of daily decks. (`README.md`, `CLAUDE.md`)

## [0.23.0] — 2026-12-29

### Added

- **Like any generated deck.** After a Practice, Time Attack or Endless game, alone, as a replay or in a race, you can like its deck. That lists it under Popular decks, so others can play the same numbers, until nobody likes it any more. A deck someone built is still listed only when its maker publishes it, because its ID contains the numbers they typed. One visitor can list three new decks a minute. (Ref R82; `src/decks/LikeDeck.tsx`, `src/decks/PublishedDeck.tsx`, `src/decks/publishedDecks.ts`, `src/decks/publishing.ts`, `src/live/RaceScreen.tsx`, `server/`, `wrangler.jsonc`)
- **Filters for popular decks.** Choose a type of game, and today, this week or all time. Daily decks are listed too. For this, the server keeps each deck's likes per day for the last seven days, and nothing about who liked. Likes from before this version count only for all time. (Ref R82; `src/decks/PopularDecksScreen.tsx`, `server/DecksObject.ts`)

### Changed

- **Publish is easier to find.** It's right below Share on a deck you built, and on the result screen after you play one. (Ref R82; `src/decks/MyDeckScreen.tsx`, `src/game/ResultScreen.tsx`)
- **Privacy page.** Explains what liking a deck sends and what the server keeps, in both languages. (`src/pages/Privacy.tsx`, `src/text/`)
- **README, CLAUDE.md and backlog.** Define "Listed deck" and when a deck's ID may reach the server. The backlog adds themes bought with coins (Ref R83), IndexedDB for game records (Ref R84), a Stats page (Ref R85), a livelier Popular decks page (Ref R86), the privacy page in Markdown (Ref R87) and a test audit (Ref R88). (`README.md`, `CLAUDE.md`, `BACKLOG.md`)

## [0.22.0] — 2026-12-29

### Added

- **Navigation.** Start, Decks, History and Friends are one tap away on every screen except while playing: at the bottom of the window on phones, and in the header on wide screens. While you're in a lobby, it leads back there from any other screen, or lets you leave after asking. (Ref R58; `src/shell/SiteNav.tsx`, `src/shell/PageLink.tsx`, `src/live/leaveLobby.ts`, `src/live/membership.ts`, `src/App.tsx`)
- **Likes for daily decks.** Once you've played a daily deck you can like it, and the start screen shows how many people like today's. The browser sends only the day, and the server keeps one total per day. (`src/daily/dayLikes.ts`, `src/decks/LikeDeck.tsx`, `src/decks/publishing.ts`, `server/`)
- **Personal bests for daily decks.** Daily decks have their own row in History and no longer count towards Practice. Bests from earlier games are sorted out once, from the games your browser saved. (Ref R63; `src/results/stats.ts`, `src/results/HistoryScreen.tsx`)
- **Grades in History and shared games.** They also cover games played before grades existed. Personal bests show the best grade. (Ref R80; `src/game/grade.ts`, `src/results/`, `src/share/shareText.ts`)
- **App icons.** The site can be added to a phone's home screen with its own icon. (`public/`, `index.html`)

### Changed

- **A more inviting start screen.** Today's daily deck and the three game modes are in focus. An example, such as "twoandforty → 42", changes with each visit. Phones show it until the first game. (Ref R81; `src/game/StartScreen.tsx`, `src/game/Start.css`, `src/game/example.ts`, `src/daily/DailyPanel.tsx`)
- **New logo.** The name in two lines, with a matching favicon and link preview. (`src/shell/Logo.tsx`, `public/`)
- **Decks in one place.** My decks, Popular and Play, for a deck's ID or link, are three tabs under Decks. Play a deck is no longer in the header. (`src/decks/DecksHeading.tsx`, `src/decks/PlayDeckScreen.tsx`)
- **Simpler header.** It has no line below it, and the sound button is now on the start screen on phones too. (`src/shell/Shell.css`)
- **What a deck is.** We keep the word "deck", and My decks and Play now explain it. (Ref R67; `src/text/`)
- **Page descriptions and share messages.** They cover grades, duels and lobbies, and the home page's description shows a 65-letter number. (Ref R68; `src/text/`, `src/share/shareText.ts`)
- **Icons in buttons.** Buttons such as Play again, Share, Save deck, Quit and Back have a symbol beside the word. (Ref R69; `src/shell/icons.tsx`, `src/shell/BackButton.tsx`)
- **More space below the keypad.** (Ref R73; `src/entry/DigitEntry.css`, `src/game/Play.css`)
- **Colours for Quit and the deck ID.** Their borders have a tint of red and blue. (Ref R74; `src/shell/Shell.css`)
- **Shared styles.** Header buttons, text fields and small buttons each have one style, text up to 1.5rem uses six sizes, and shared styles and icons are in one place. (Ref R76, Ref R77, Ref R78, Ref R79; `src/index.css`, `src/shell/`, `src/style/`)
- **Privacy page.** Explains likes for daily decks, in both languages. (`src/pages/Privacy.tsx`, `src/text/`)
- **README, CLAUDE.md and backlog.** Cover the navigation and likes for daily decks. The backlog adds likes for any deck, with filters for popular ones (Ref R82). (`README.md`, `CLAUDE.md`, `BACKLOG.md`)

## [0.21.0] — 2026-12-29

### Added

- **Grades.** The result screen shows a grade from S+ to F under the score. It compares the score with the most the deck allows, so results from different decks can be compared. A game without mistakes always gets at least a B. Practice, daily decks and hand-picked decks of 5 numbers or more have grades. Games with a clock and games you quit don't. (Ref R72; `src/game/grade.ts`, `src/game/ResultScreen.tsx`, `src/game/Result.css`, `src/text/`)
- **Visual patterns page.** For designers, at `/style`: every colour, button, icon and text style in light and dark, with what each is for. It's only in English, nothing links to it, and it stays out of search results. (Ref R75; `src/style/`, `src/App.tsx`, `src/pages/address.ts`, `netlify.toml`, `vite.config.ts`)

### Changed

- **README and CLAUDE.md.** Define "Grade" and its limits, and cover the visual patterns page. (`README.md`, `CLAUDE.md`)

## [0.20.0] — 2026-12-29

### Added

- **Duels.** A new game for two or more players in a lobby. Everyone sees each number at the same moment, and the first right answer wins the point. A wrong answer puts you out for that number, and the last player left gets the point. The host picks whether 3, 4, 6 or 10 points win. (Ref R13; `server/duel.ts`, `src/live/duel.ts`, `src/live/DuelScreen.tsx`, `src/live/DeckPicker.tsx`, `src/live/LobbyRoom.tsx`, `src/live/useLobby.ts`)
- **Secret numbers and fair timing.** The server makes each number only when its round starts, so nobody can look ahead. The time counts from when the number reaches you, so a slow connection is no disadvantage, up to half a second. (Ref R13; `server/duel.ts`, `server/LobbyObject.ts`)
- **Duels in History.** Shows whether you won, lost or quit, and the points. The graph of games per day counts duels too. Opponents' names aren't saved. (Ref R13; `src/results/`)

### Changed

- **Players in a lobby have to reload once.** The site and the lobby server now use version 2 of their messages. (`src/live/protocol.ts`)
- **Usage counter.** Also counts duels started, finished and quit. (`src/usage/events.ts`)
- **Privacy page.** Covers what the server stores during a duel, that duels are counted, and that History keeps their results, in both languages. (`src/text/`)
- **README and CLAUDE.md.** Cover duels, and define "Duel" and "Point". (`README.md`, `CLAUDE.md`)

### Removed

- **"Coming soon" on the About page.** Duels were the only thing left in it, and are now listed with the game modes. (`src/pages/About.tsx`, `src/index.css`)

## [0.19.0] — 2026-12-29

### Added

- **Published decks.** You can publish a deck you built under My decks. Anyone can then find it under Popular decks, in its language, and play it. Its counts show how often it was started, finished, saved and liked. Only first tries count, and a deck can be liked once you've played it. Taking a deck down deletes its counts. Its name stays in your browser, and the counts keep no record of who did what. (Ref R55; `src/decks/publishing.ts`, `src/decks/publishedDecks.ts`, `src/decks/PublishedDeck.tsx`, `src/decks/PopularDecksScreen.tsx`, `server/DecksObject.ts`, `server/index.ts`, `wrangler.jsonc`, `netlify.toml`)

### Changed

- **Privacy page.** Explains published decks and their counts, in both languages. (`src/pages/Privacy.tsx`, `src/text/`)
- **README and CLAUDE.md.** Cover published decks, and say when the counting rule has its exception. (`README.md`, `CLAUDE.md`)

## [0.18.0] — 2026-12-29

### Added

- **Usage counter.** The live site counts page visits, games started, finished and quit, How it works, and a few actions such as sharing a deck, as hourly totals on our own server. First tries, replays and races are kept apart. It stores nothing about who they came from: no cookies, visitor IDs, IP addresses, deck IDs or scores. (Ref R35; `src/usage/`, `server/UsageObject.ts`, `server/index.ts`, `wrangler.jsonc`, `src/App.tsx`, `src/live/LobbyRoom.tsx`)

### Changed

- **Privacy page.** Explains what is counted, and that every visitor's browser now contacts Cloudflare, not only when playing with friends. (`src/pages/Privacy.tsx`, `src/text/`)
- **README and CLAUDE.md.** Cover the usage counter and how to read its totals. (`README.md`, `CLAUDE.md`)
- **Backlog.** Adds space below the keypad, colours for Quit and the deck ID, a page of visual patterns, and votes on decks. (`BACKLOG.md`)

## [0.17.1] — 2026-12-29

### Added

- **Pattern icons for each number.** After a game, the list for adding numbers to a deck shows which were fast, slow or retried. (Ref R66; `src/decks/AddNumbers.tsx`)

### Changed

- **The header stays while you play.** Quit and the deck ID are now clear buttons in it, and the logo leads back to the start, which counts as quitting. The language picker, footer and background are still hidden during a game. (Ref R59, Ref R61; `src/shell/Shell.tsx`, `src/shell/Shell.css`, `src/game/PlayScreen.tsx`, `src/App.tsx`, `src/live/RaceScreen.tsx`, `src/intro/TryOut.tsx`)
- **Sound beside light and dark mode.** The sound button is in the header of every screen, except the start screen on phones, which has no room for it. You can also switch between light and dark mode during a game. (Ref R60; `src/sound/SoundToggle.tsx`, `src/shell/Shell.tsx`)
- **One start screen.** It looks the same on every visit. How it works opens its slides over the whole page, and still stands out before a game until you've seen it. (Ref R57; `src/game/StartScreen.tsx`, `src/intro/`)
- **"Back to start".** Replaces "Other games", which didn't say where it goes. (Ref R62; `src/text/`)
- **Tidier History.** Replays no longer make a row taller on wide screens, and the key to the pattern shows once, above the lists. Games of more than 20 numbers show their pattern when opened. (Ref R64; `src/results/HistoryScreen.tsx`, `src/results/RunPattern.tsx`)
- **Gold borders for personal bests.** (Ref R65; `src/results/HistoryScreen.css`, `src/index.css`)
- **Clearer How it works slides.** Each slide has its own title, and there's more space above the Next button. (Ref R70, Ref R71; `src/text/en.ts`, `src/intro/Intro.css`)
- **README.** Covers the header during a game and the start screen. (`README.md`)
- **Backlog.** Adds grades and icons in buttons, a way to the lobby in the navigation, and ideas for the share text. (`BACKLOG.md`)

### Fixed

- **Half a number on the first slide.** The line below the title of How it works stopped at "Forty-seven thousand". (`src/text/en.ts`)

## [0.17.0] — 2026-12-29

### Added

- **Play with friends.** Create a lobby and share its 4-character code, link or QR code. Friends join with a name, and no account. The host picks the deck and can remove people. A lobby holds up to 50 players, and is deleted within a day. (Ref R56; `src/live/`, `server/lobby.ts`)
- **Races.** Everyone in a lobby starts the same deck together and plays at their own pace, with a live leaderboard of scores, progress and patterns. The highest score wins. A race counts as your first try of its deck, and shows up in History. (Ref R56; `src/live/RaceScreen.tsx`, `src/live/race.ts`, `server/race.ts`)
- **Spectators.** Join to watch only, with a large leaderboard made for a TV at a party. The host can be a spectator too. (Ref R56; `src/live/Leaderboard.tsx`)
- **Reconnecting.** After a lost connection or a reload, you get your place back, and a race carries on where you were. (Ref R56; `src/live/connection.ts`, `src/live/racePlayer.ts`)
- **The lobby server.** A Cloudflare Worker with one Durable Object per lobby. It checks every answer with the same rules as the site. `npm run server` starts it locally, and its tests run with `npm test`. (Ref R56; `server/`, `wrangler.jsonc`, `src/live/protocol.ts`, `vite.config.ts`)

### Changed

- **Privacy page.** Covers Cloudflare, what a lobby stores and for how long, and what the browser remembers about it. (`src/pages/Privacy.tsx`, `src/text/`)
- **Newer Node.** Development needs Node 22.19 or newer, because of Cloudflare's tools. (`package.json`)
- **README and CLAUDE.md.** Cover lobbies, races and how the server is deployed. (`README.md`, `CLAUDE.md`)
- **Backlog.** Duels are now their own item, with rules for more than two players. Adds ideas for the navigation, the playing screen, History and wording. (`BACKLOG.md`)

## [0.16.0] — 2026-12-29

### Added

- **Build your own deck.** Add numbers from a finished game or type any number, such as 100010, then name, reorder and share the deck. (Ref R19; `src/decks/MyDeckScreen.tsx`, `src/decks/AddNumbers.tsx`, `src/decks/TypeNumber.tsx`)
- **My decks.** Save any deck, including one a friend sent, under a name only you see. The list has every deck you built or saved, and a saved deck shows its numbers once you've played it. (Ref R19; `src/decks/myDecks.ts`, `src/decks/MyDecksScreen.tsx`, `src/decks/SaveDeck.tsx`)
- **An address for every screen.** Modes, past days, decks and History can be bookmarked and shared, and the browser's Back and Forward buttons work. A deck's address is always its link, so copying it during or after a game shares the same numbers. (`src/pages/navigation.ts`, `src/pages/route.ts`, `src/App.tsx`, `netlify.toml`)
- **A Play button before each game.** The clock only starts when you're ready. (`src/game/ReadyScreen.tsx`)
- **Statistics in History.** Cards sum up your stored games. One graph shows the games of each type you played on each of the last 30 days, and another each day's best score. The browser saves a count of games per day for this, which the privacy page now lists. (`src/results/StatCards.tsx`, `src/results/PlaysGraph.tsx`, `src/results/ScoresGraph.tsx`, `src/results/plays.ts`, `src/text/`)

### Changed

- **New start screen.** Today's deck has a panel with your scores of the last five days, the modes are tiles, and Play a deck is in the header. How it works is open on a first visit and folds away after that. (`src/game/StartScreen.tsx`, `src/daily/DailyPanel.tsx`, `src/intro/IntroCard.tsx`, `src/shell/Shell.tsx`)
- **Replays are shuffled.** Numbers of the same length trade places, so you can't learn the order by heart. The first try keeps the same order for everyone. (Ref R47; `src/decks/replay.ts`, `src/game/game.ts`)
- **History shows more at a glance.** On wide screens, each game and personal best shows how every number went. Choosing one opens the details, with buttons to replay, share or save its deck. (`src/results/HistoryScreen.tsx`, `src/results/RunPattern.tsx`)
- **Shorter IDs for hand-picked decks.** Each number takes only the space it needs, so the links of decks you build stay short. No earlier version could make such a deck, and links to all other decks still work. (`src/decks/ids.ts`)
- **"English" for short.** English (German rules) is now just called English. (Ref R33; `src/numbers/numberToWords.ts`, `src/settings/RulesetPicker.tsx`)
- **Simpler How it works.** Where it covers the page, one Got it button replaces Skip and Back. (`src/intro/`)
- **README.** Covers addresses, building decks, the start screen and History. (`README.md`)
- **Backlog.** Duels are by invitation only, with no matchmaking or leaderboard. Adds save counts and popular decks, and drops items no longer planned. (`BACKLOG.md`)

### Removed

- **English (Standard) for new games.** It had no swapped tens and ones to decode. Old links, history and personal bests that use it still work. (Ref R33; `src/settings/RulesetPicker.tsx`)

### Fixed

- **No focus ring on load.** A button no longer looks highlighted before you press a key. (`src/main.tsx`, `src/index.css`)
- **Vite's config warning.** The config now loads with Vite's native loader. (`vite.config.ts`, `scripts/pageHtml.ts`, `tsconfig.json`)

## [0.15.0] — 2026-12-28

### Added

- **An address for each language.** The game is in German at `/de/`, with its own start, About and Privacy pages for search engines to list. Each page links to its counterpart in the other language, and the sitemap lists them all. (Ref R53; `src/pages/address.ts`, `scripts/pageHtml.ts`, `netlify.toml`, `public/sitemap.xml`)
- **Privacy page.** Says who publishes the game, what Netlify and GitHub receive, what the browser saves, and what rights visitors have. It's in English and German, linked from the footer. A test fails when the site saves something new or contacts another service, so the page stays true. (Ref R52; `src/pages/Privacy.tsx`, `src/text/`)

### Changed

- **The address decides the language.** The bare domain is always English and `/de/` always German, for the numbers and the interface together. Choosing a language in the picker goes to its address. The choice between the two English rulesets is still remembered. (Ref R53; `src/App.tsx`, `src/settings/RulesetPicker.tsx`)
- **German decks are shared under `/de/d/`.** Opening one, by link, by ID or from History, now shows the interface in German too. (Ref R53; `src/share/links.ts`, `src/App.tsx`)
- **README.** Covers language addresses and when to update the privacy page. (`README.md`)
- **Backlog.** Adds a German Impressum (legal notice). (`BACKLOG.md`)

### Removed

- **Language from the browser.** A first visit no longer starts in German because of the browser's language. (Ref R53; `src/settings/RulesetPicker.tsx`)

## [0.14.2] — 2026-12-28

### Changed

- **The game comes first on the start screen.** The large How it works card is gone, so first-time visitors get the same layout as everyone else. How it works is a button among the game modes until you finish or skip it, then the small link it was before. (Ref R51; `src/game/StartScreen.tsx`, `src/game/Start.css`, `src/intro/`)
- **README.** Describes where How it works appears. (`README.md`)
- **Backlog.** Adds an address for each language, which the privacy page now waits for, and settles who the privacy page names. (`BACKLOG.md`)

## [0.14.1] — 2026-12-28

### Added

- **Titles and link previews for each page.** The start, About and What's new pages each have their own title and description for search results and link previews, aimed at people looking for German numbers practice. In the browser, they follow the interface language. A shared deck's link now previews as a challenge, and shared decks stay out of search results. (Ref R28; `scripts/pageHtml.ts`, `src/pages/pageInfo.ts`, `index.html`, `netlify.toml`)
- **Sitemap and `robots.txt`.** They tell search engines which pages to list. (Ref R28; `public/`)

### Changed

- **About page.** Now explains how to play, the number languages and each game mode, before the story behind the game. (Ref R28; `src/pages/About.tsx`, `src/text/`)
- **Clearer wording.** The start screen says what you do: "Read German-style numbers, type the digits". The empty History screen no longer says that only finished games show up. (Ref R28; `src/text/`)
- **README.** Covers page titles, link previews and what a new page needs. (`README.md`)
- **Backlog.** Replaces Google Analytics with a simple usage counter of our own, which waits for the multiplayer server. Adds a home page without the How it works card, and a privacy page. (`BACKLOG.md`)

## [0.14.0] — 2026-12-28

### Added

- **Sounds.** Key presses, right and wrong answers, and the end of a game each have a short sound. A button on the playing screen turns them off, and the browser remembers it. (Ref R9; `src/sound/`, `src/game/PlayScreen.tsx`, `src/entry/DigitEntry.tsx`)
- **German interface.** Choosing Deutsch now also switches the buttons, messages and screen-reader labels to German. A friend's German deck changes only the numbers. How it works is hidden in German, because it teaches with English words, and the lines on the What's new page stay in English. (Ref R21; `src/text/`, `src/App.tsx`)
- **Language from the browser.** On a first visit, a browser that prefers German to English starts in German. Everyone else starts with English (German rules). (Ref R34; `src/settings/RulesetPicker.tsx`)

### Changed

- **Less predictable numbers.** Practice, Time Attack and the daily deck now mix lengths and add more zeros as they go on, like Endless. Existing decks, including past daily decks, have new numbers but keep their recorded scores. Personal bests in Practice and Time Attack start again. (Ref R49; `src/decks/deck.ts`, `src/game/modes.ts`, `src/results/stats.ts`)
- **README and working guidelines.** Cover sounds, the interface language, quitting, and where text for players belongs. (`README.md`, `CLAUDE.md`)

### Fixed

- **Quitting no longer gives a second first try.** Quitting, reloading or closing the page after answering at least once now counts as your try, with the score so far. History shows these games as "Quit", and they never count as personal bests. (Ref R50; `src/App.tsx`, `src/game/game.ts`, `src/results/`)

## [0.13.0] — 2026-12-28

### Added

- **Endless mode.** The clock starts at 30 seconds. A right answer adds 1 second per digit, a wrong one takes away 5, and the game ends when time runs out. Numbers grow from 4 to 12 digits in mixed lengths, with more and more zeros. (Ref R7; `src/game/modes.ts`, `src/game/game.ts`, `src/decks/deck.ts`)
- **Personal bests.** The result screen compares your score with your best, and History shows your bests for each game mode and language. Only the first try of a generated deck counts. Games already in your History are included. (Ref R10; `src/results/stats.ts`, `src/results/HistoryScreen.tsx`, `src/game/ResultScreen.tsx`)
- **What's new page.** Choose the version in the footer to see every release, one line each. (Ref R42; `src/changelog/`, `src/shell/Shell.tsx`, `netlify.toml`)

### Changed

- **Start screen.** The buttons are a little closer together on phones, so all of them fit without scrolling. (`src/game/Start.css`)
- **About page.** Endless mode and personal bests are no longer listed as coming soon. (`src/pages/About.tsx`)
- **Version in `package.json`.** It now holds the release version, and a test checks that it matches this file. (Ref R48; `package.json`, `src/changelog/changelog.test.tsx`)
- **README and working guidelines.** Cover Endless, personal bests and the new release steps. (`README.md`, `CLAUDE.md`)
- **Backlog.** Adds mixed lengths and more zeros for the other modes. (`BACKLOG.md`)

### Removed

- **Sharing a single number.** Share the whole deck instead. Links to a single number no longer open, and those games no longer show in History. (Ref R46; `src/game/ResultScreen.tsx`, `src/decks/ids.ts`, `src/share/links.ts`)

## [0.12.0] — 2026-12-28

### Added

- **History.** Lists every game you finish in this browser, replays included, grouped by day and newest first. Choose one to open its deck again, to share your score or play for fun. The last 200 games are kept, and "No results yet" offers a game until you finish one. Replays never change a recorded score. (Ref R26; `src/results/HistoryScreen.tsx`, `src/results/history.ts`, `src/game/StartScreen.tsx`)

### Changed

- **About page.** Game history is no longer listed as coming soon. (`src/pages/About.tsx`)
- **Editor window.** The project's VS Code window has its own colours and a title with the project name. This is local to each editor, not part of the game. (`.vscode/settings.json`)
- **README.** Explains History and its limit of 200 games, and adds the term to the terminology table. (`README.md`)
- **Backlog.** Explains how single-number links relate to decks, for when they're removed. (`BACKLOG.md`)

## [0.11.1] — 2026-12-28

### Changed

- **Deck IDs.** Every generated deck has one short ID, such as `wrb1-w7v9`, which holds its game mode and language too. It replaces the visible seed. Tap it to copy the ID; a hand-picked deck's ID is too long to show, so its label says "Copy deck ID". (Refs R45 and R27; `src/decks/ids.ts`, `src/decks/DeckIdLabel.tsx`)
- **Play a deck.** Replaces "Play a seed". Type a deck ID, or paste a link or a whole shared message, and see which game it is before you play. A future daily deck is refused until its day. (Ref R45; `src/decks/PlayDeckScreen.tsx`)
- **Shorter links.** Shared decks now use `/d/` followed by the deck ID, for example `numdeco.de/d/wrb1w7v9?beat=747`. Links from before this version (`/?deck=…` and `/?challenge=…`) no longer open their game; they show the start page. (Refs R45 and R27; `src/share/links.ts`, `netlify.toml`)
- **Random decks skip daily dates.** Random seeds never fall on a date that a daily deck uses, so a random deck can't be mistaken for one. (Ref R45; `src/decks/deck.ts`)
- **README.** Explains deck IDs and the new "Play a deck" screen in place of seeds. (`README.md`)

## [0.11.0] — 2026-12-28

### Added

- **Logo.** A clock-style 23 with a line under the 3, because "dreiundzwanzig" says the 3 first. It's also the browser icon. (Ref R31; `src/shell/Logo.tsx`, `public/favicon.svg`)
- **How it works on a first visit.** The first slide is already open on the start screen. Skip it or finish it and it won't open by itself again. From a friend's link you can look at it and go back to the shared game at any point. (Ref R41; `src/intro/`)
- **Past daily decks.** A calendar shows your scores and lets you play the days you missed. (Ref R32; `src/daily/Calendar.tsx`)
- **Seeds.** Every generated deck shows its seed. Tap it to copy a link, or type one in to play it. Future daily decks stay closed until their day. (Ref R40; `src/seed/`)
- **Recorded scores.** The first finished try of any deck is the one that counts. Opening a deck again shows that score and offers a replay for fun. (`src/results/`, `src/share/AlreadyPlayed.tsx`)
- **Pattern of a game.** See which numbers were fast, slow or needed another try, and share it along with your score. (Ref R25; `src/results/`, `src/share/shareText.ts`)
- **About page.** The story behind the game, how German numbers are formed, and what's coming. (Ref R20; `src/pages/About.tsx`)
- **Footer.** Shows the version and links to GitHub, with its star count. (Refs R23 and R36; `src/shell/`)
- **"No page here" screen** for wrong addresses, and a clearer one for broken links. (`src/pages/NotFound.tsx`, `src/share/BrokenLink.tsx`, `netlify.toml`)

### Changed

- **New design everywhere,** in light and dark mode, with the Barlow typeface. Playing has no header or footer, so nothing distracts from the number. (Ref R31; `src/index.css` and every screen)
- **Speed bar.** Wider, centred between the number and your digits, and shrinks towards the middle. (Ref R39; `src/game/Play.css`)
- **Right and wrong answers** show briefly in green or red, without slowing you down. (`src/entry/DigitEntry.tsx`)
- **How it works** starts from a normal English number and changes one thing at a time. (`src/intro/slides.ts`)
- **Number language** is picked from a searchable list that shows an example of each. (`src/settings/RulesetPicker.tsx`)
- **Tagline.** "Type German-style numbers as fast as you can", on the start screen, in search results and in link previews. (Ref R38; `index.html`)
- **Background** of faint clock digits. Each one hides a number that shows around the mouse. (Ref R43; `src/shell/Backdrop.tsx`)
- **Link preview image** in the new design. (Ref R44; `public/og-image.png`)
- **README and backlog.** Cover the new screens and terms, and add a changelog page, one deck ID instead of a seed, no single-number sharing, and shuffled replays. (`README.md`, `BACKLOG.md`)

## [0.10.0] — 2026-12-28

### Added

- **Daily deck.** Ten new numbers every day, the same for everyone in every language. Your first finished try is the score that counts; replays are just for fun. Friends' daily links count too. (Ref R24; `src/daily/`, `src/App.tsx`, `src/game/StartScreen.tsx`, `src/game/ResultScreen.tsx`, `src/share/InvitationScreen.tsx`)

### Changed

- **README.** Explains the daily deck and who the game is for: English speakers first, then German, then other languages. (`README.md`)
- **Backlog.** Puts playing against other people ahead of the bot, and English speakers first. Adds visible seeds, browser language detection, analytics, a GitHub link with stars, contributed languages, a tagline and a wider speed bar, and one design prompt that covers them. (`BACKLOG.md`)

### Fixed

- **Backlog.** Repairs the Platform heading and the headings of the design and game log entries, broken by mistake in 0.9.0. (`BACKLOG.md`)

## [0.9.0] — 2026-12-28

### Added

- **How it works.** A short intro shows English speakers how German numbers are built: no spaces, and swapped tens and ones. It walks through one number step by step, then gives you three to try. (Ref R29; `src/intro/`, `src/game/StartScreen.tsx`, `src/App.tsx`)

### Changed

- **English (German Rules) is now the default.** New players start with the swapped tens and ones the game is about. English (Standard) is still in the list, and a language you already chose is kept. (Ref R30; `src/settings/RulesetSelect.tsx`)
- **README.** Covers the intro and the new default. (`README.md`)
- **Backlog.** Adds shorter share links, better copy and search text, a design pass with a logo, a calendar of past daily decks, and a decision on keeping English (Standard). (`BACKLOG.md`)

## [0.8.0] — 2026-12-28

### Added

- **Alarm-clock digits.** Your answer, scores and the Time Attack countdown now appear in large seven-segment digits. (Ref R8; `src/display/`)
- **Icon and link preview.** The site has a browser tab icon, and shared links include a preview picture. (`public/`, `index.html`)

### Changed

- **Clean new look.** A white page with soft grey keys, less clutter and a matching dark mode. (`src/index.css`, `src/entry/DigitEntry.css`)
- **Backlog.** Adds a daily deck, a pattern in share text and a log of completed games. The leaderboard is now a separate item. (`BACKLOG.md`)

### Fixed

- **Long numbers no longer break in the middle of a word.** (`src/numbers/Prompt.tsx`)
- **The keypad stays in place** when a number takes more lines, except for the longest numbers on very small phones. (`src/index.css`)

### Removed

- **Draft arcade artwork.** The unused logo, icon and share image. (`logo.svg`, `favicon.svg`, `og-image.svg`)

## [0.7.0] — 2026-12-28

### Added

- **Share links.** Share a finished game, with your score to beat, or a single number you solved. Whoever opens the link plays exactly the same numbers. (Ref R18; `src/share/`, `src/game/ResultScreen.tsx`, `src/App.tsx`)
- **Live at numdeco.de.** The site is online at https://numdeco.de, hosted on Netlify. (Ref R11)

### Changed

- **README.** Now explains how sharing works. (`README.md`)
- **Backlog.** Adds showing the version number in the footer. (`BACKLOG.md`)

## [0.6.0] — 2026-12-28

### Added

- **Netlify setup.** The project is ready to be hosted on Netlify, with tests run before every deploy. The site is not online yet: the Netlify account and domain still need connecting. (Part of Ref R11; `netlify.toml`)

### Changed

- **Deployment docs.** The README and working guidelines explain how deploys work. (`README.md`, `CLAUDE.md`)

## [0.5.0] — 2026-12-28

### Added

- **Time Attack mode.** Solve as many numbers as you can in 90 seconds. The start screen now has a button for each mode. (Ref R6; `src/game/modes.ts`, `src/game/Countdown.tsx`, `src/game/StartScreen.tsx`)
- **Visible bonuses.** A shrinking bar shows how much speed bonus is left, and a multiplier such as ×1.3 shows your streak. (Ref R22; `src/game/PlayScreen.tsx`)
- **Key highlighting.** On-screen keys light up when you press them on your keyboard. (`src/entry/DigitEntry.tsx`)

### Changed

- **Result screen.** You can now change mode after a game. Play again waits a moment before it responds, so pressing Enter as a game ends doesn't skip your result. (`src/game/ResultScreen.tsx`)

## [0.4.0] — 2026-12-28

### Added

- **Practice mode.** The first playable version: ten numbers with no time limit, growing from 3 to 7 digits. You get points for speed and streaks, another try after a wrong answer, and a result at the end. (Ref R3; `src/game/`, `src/App.tsx`)
- **Seeded decks and IDs.** Every game now plays from a deck that can be recreated exactly from its ID. Sharing by link is not available yet. (Ref R17; `src/decks/`)

### Changed

- **More room for the game.** The site name moved to the top bar, and the page fits without scrolling on phones and desktop. (`src/index.css`, `src/entry/DigitEntry.css`)
- **README.** Now explains scoring, Practice mode and how IDs work. (`README.md`)

## [0.3.0] — 2026-12-28

### Added

- **Keypad and keyboard input.** Type digits on the keyboard or the on-screen keypad. Escape, Backspace or Clear wipes the whole entry, and Enter submits it. The page has one fixed number to try it with. (Ref R4; `src/entry/`, `src/App.tsx`)
- **Number language dropdown.** Choose English (Standard), English (German Rules) or German (Authentic). English (Standard) is the default, and the browser remembers your choice. (`src/settings/RulesetSelect.tsx`)
- **Light and dark mode.** The page follows your device setting until you press the button to switch, then remembers your choice. (`src/settings/ThemeToggle.tsx`, `index.html`)

### Changed

- **Simpler mode names.** Studio Duel is now Duel, and Endless Escalation is now Endless. The README also describes the new input rules. (`README.md`, `BACKLOG.md`)
- **Plain white page.** Replaces the dark-only placeholder. (`src/index.css`)

## [0.2.0] — 2026-12-27

### Added

- **Number generator.** Spells out any whole number from 0 to 999,999,999,999 in three rulesets: German (Authentic), English (German Rules) and English (Standard). The page does not use it yet. (Ref R2; `src/numbers/numberToWords.ts`)

### Changed

- **Planned design and controls.** The backlog now describes a clean white look with a dark mode and alarm-clock digits, a clear-everything Backspace, and another try after a wrong answer except in Studio Duel. (`BACKLOG.md`)

## [0.1.0] — 2026-12-27

### Added

- **Frontend scaffold.** A first page that runs in the browser, built with Vite, React and TypeScript. It is a placeholder; the game is not playable yet. (Ref R1; `index.html`, `src/`, `vite.config.ts`)
- **Tests.** `npm test` runs the test suite, including on Windows when the folder is opened with a lowercase drive letter. (`scripts/vitest.mjs`, `src/App.test.tsx`)

### Changed

- **Developer docs.** The README and working guidelines now list the commands to run, test and build the site. (`README.md`, `CLAUDE.md`)

## [0.0.1] — 2026-12-27

### Added

- **Project backlog.** Planned work for the game, scored and ordered. (`BACKLOG.md`)
- **Working guidelines.** How to ship backlog items, where the version is tracked, and which terms to use. (`CLAUDE.md`)
- **Draft artwork.** A logo, favicon and share image, included as inspiration rather than final branding. (`logo.svg`, `favicon.svg`, `og-image.svg`)
- **Runway plugin setting.** Enables the backlog and release workflow for this project in Claude Code. (`.claude/settings.json`)

### Changed

- **README.** Now covers the rules, game modes, shared terminology, planned sharing features and project status. (`README.md`)
