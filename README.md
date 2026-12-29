# numdeco.de

> Decode massive spelled-out numbers into raw digits under pressure.

Inspired by the *Schlag den Star* game **Zahlen schreiben**, **numdeco.de** ("Num Decode") challenges players to read long, unbroken written numbers and type the exact digits as fast as possible.

## Who It's For

numdeco.de is made for English speakers and inspired by German. That sets the order for the numbers, the interface and everything written about the game:

1. **English with German rules** comes first. It's the default, and new features are designed and written for it.
2. **German** comes second. Real German numbers are playable, and the interface is translated into German.
3. **Other languages** may follow later.

## Core Mechanics & Rulesets

- **English (German rules):** English vocabulary following German structure—no spaces under a million and flipped tens/ones (e.g., `oneandtwenty` = `21`), and spaces around `million`. This is the default.
- **Deutsch:** Standard German compound numbers with the same structure (e.g., `einundzwanzig` = `21`), and spaces around `Million` / `Millionen`.
- **English (Standard):** Traditional English number words without spaces or punctuation for pure speed-reading. Whether to keep it is under review.
- **Later:** Other languages, such as the French and Danish base-20 (vigesimal) counting systems.

A dialog switches ruleset, and a button switches between light and dark mode. Changing either is only possible outside a game. The browser remembers light or dark mode, and which of the two English rulesets was chosen.

The address alone decides the language, for the numbers and the interface together: `/` is always English, and `/de/` is always German. Nobody is redirected because of their browser or an earlier choice. Choosing a ruleset in the other language goes to that language's address. Shared decks work the same way: a German deck's link starts with `/de/d/`, and an English one's with `/d/`. Opening a German deck by its ID or from History also moves to `/de/`. What's new exists only in English, at `/changelog`.

Key presses, right and wrong answers, and the end of a game have short sounds. A button on the playing screen turns them off, and the browser remembers that too.

## Keypad & Input Rules

- **Unformatted Input:** Digits are entered as a raw, continuous string (`654321`) with no auto-commas.
- **All-or-Nothing Clear:** You can't delete a single digit. `Clear`, `Escape` and `Backspace` all wipe the entire entry.
- **Submit:** `Enter` submits. A wrong answer wipes the entry and you try the same number again, except in Duel.
- **Sudden Death:** In Duel, one wrong answer loses the round.

## How It Works Intro

**How it works** teaches English speakers the two rules with one fixed example: no spaces, and swapped tens and ones. It ends with three numbers to try, of 3, 4 and 5 digits. It has no score, clock or share link, and its numbers always use English (German rules).

Until someone has finished or skipped it, it's a button among the game modes on the start screen. The browser remembers that, and after that it's a small link. Someone who opens a friend's link sees the shared game first, can look at How it works, and always has a button back to the game. It's hidden while the interface is in German, because it teaches with English words.

## Game Modes

In every mode, numbers get longer during the game, but in mixed lengths, so the next one is hard to predict. They also get more zeros, which are harder because the words skip them.

Practice, Time Attack and Endless are playable now; Duel is planned.

The **daily deck** is ten new numbers each day, played like Practice. Everyone gets the same numbers, whatever ruleset they use. A new deck starts at midnight in the player's own time zone. Opening a friend's daily link counts as your try for that day. **Past days** shows a calendar where you can play any day you missed, back to December 2026.

For every deck, your first try is the recorded score, saved in your browser. You can replay a deck for fun, but that score stays. Quitting, reloading or closing the page after answering at least once counts as a try too, with the score so far. Otherwise someone could look at the numbers first.

**History** lists your last 200 games, including replays and games you quit. Choosing one opens its deck again, to share or replay. It also shows your **personal bests** for each game mode and ruleset: score, accuracy, and time or numbers solved. Only the first try of a generated deck counts towards them.

- **Practice:** Ten numbers with no time limit, from 3 up to 7 digits.
- **Duel (1v1, or vs. Bot):** Best-of-7 or Best-of-11 head-to-head race.
- **Time Attack (90s):** Solve as many numbers as possible before time runs out. Numbers go from 3 up to 7 digits.
- **Endless:** The clock starts at 30 seconds. A right answer adds 1 second per digit, a wrong one takes away 5, and the game ends when time runs out. Numbers go from 4 up to 12 digits.

## Scoring

While you play, a shrinking bar shows how much speed bonus is left, and a multiplier such as `×1.3` shows your streak.

- **Base:** 10 points per digit.
- **Speed:** up to double for a fast answer. The bonus runs out after 2 seconds per digit.
- **Streak:** 10% more for each number in a row you got right the first time, up to double.
- **Wrong answer:** ends the streak, and that number earns only its base points.

## Look

The design uses the Barlow typeface, one accent colour and alarm-clock digits. All text is in [src/text/](./src/text/), one file per language. Colours are defined at the top of [src/index.css](./src/index.css). The playing screen has no header, footer or background, so nothing distracts from the number. Features that aren't built yet have a dashed border and say "Coming soon".

## Search & Link Previews

The site targets people looking for German numbers practice. Titles and descriptions are under `pages` in [src/text/](./src/text/), and the build writes them into one HTML file per page and language, with links to the same page in other languages. A new page also needs its address in [src/pages/address.ts](./src/pages/address.ts), and in `netlify.toml` and `public/sitemap.xml` for each language. Shared decks have their own link preview and stay out of search results.

## Privacy

The page at `/privacy` and `/de/privacy` says what happens to visitors' data. Update it, and its date in [src/pages/Privacy.tsx](./src/pages/Privacy.tsx), before the site saves something new in the browser or contacts another service. A test fails when either changes.

## Terminology

Use these words the same way in the code, the interface and the docs.

| Term | Meaning |
| --- | --- |
| **Prompt** | The spelled-out number shown on screen, such as `einundzwanzig`. |
| **Ruleset** | How numbers are spelled out, such as English (German rules). |
| **Challenge** | One number in one ruleset. |
| **Deck** | An ordered list of challenges, either generated or hand-picked. Every game is played from a deck. Generated decks never run out; hand-picked decks hold up to 100 challenges. |
| **Seed** | The value a generated deck is built from. The same seed and settings always give the same deck. Hand-picked decks have no seed. Used in the code only: players see the deck ID instead. |
| **Daily deck** | The generated deck for one calendar day. Its seed is the date. |
| **Deck ID** | The code that identifies a deck, its ruleset and its game mode, such as `wrb1-w7v9`. The same numbers in another mode or ruleset have another ID. A generated deck's ID has 8 characters; a hand-picked deck's grows with every number. Capitals and hyphens don't matter. IDs don't show the answer, but they aren't secret: someone determined could decode one. |
| **Game mode** | The rules a game is played by: Practice, Duel, Time Attack or Endless. |
| **Intro** | The slides and three try-out numbers behind "How it works". Not a game mode. |
| **Recorded score** | The score of the first try of a deck in one game mode, finished or quit. It never changes. |
| **Personal best** | The best result so far in one game mode and ruleset, from first tries of generated decks. |
| **Replay** | Any later try of a deck that already has a recorded score. |
| **History** | The games saved in this browser, including replays and games that were quit. |
| **Pattern** | The row of symbols showing how each number went: fast (■), slow (◧) or retried (□). |
| **Round** | One attempt at one challenge. |
| **Game** | One play-through of a deck in one game mode, from first round to final result. |
| **Lobby** | Where players gather online before a live game. |

We say *deck*, not *set*: "set" is also a common verb, a JavaScript type and a scoring unit in sports.

## Sharing & Competing

- **Share a deck** by link from the result screen, so others play exactly the same numbers. A shared game includes your score to beat and your pattern. Anyone can edit a link, so that score isn't proof.
- **Copy a deck's ID** by tapping it, or **play a deck** by typing in its ID or pasting a link. A future daily deck's ID is refused until its day.

Planned:

- **Build a deck** by collecting challenges while playing.
- **Compete live** in a lobby, or **in your own time** by playing the same deck and comparing results.

## Development

Built with Vite, React and TypeScript. Needs Node 22.12 or a newer LTS version.

```sh
npm install
npm run dev      # start the local dev server
npm test         # run the tests
npm run build    # type-check and build to dist/
npm run preview  # serve the built site locally
```

## Deployment

Netlify hosts the site and reads its settings from [netlify.toml](./netlify.toml). Merging to `main` runs the tests, builds the site and puts it live. If a test or the build fails, the live site stays as it was. Each pull request gets its own preview link.

## Status & Backlog

Practice, Time Attack and Endless are playable. Single-player runs entirely in the browser, with no backend.

See [BACKLOG.md](./BACKLOG.md) for planned work and what's next.
