# numdeco.de

> Decode massive spelled-out numbers into raw digits under pressure.

Inspired by the *Schlag den Star* game **Zahlen schreiben**, **numdeco.de** ("Num Decode") challenges players to read long, unbroken written numbers and type the exact digits as fast as possible.

## Who It's For

numdeco.de is made for English speakers and inspired by German. That sets the order for the numbers, the interface and everything written about the game:

1. **English with German rules** comes first. It's the default, and new features are designed and written for it.
2. **German** comes second. Real German numbers are playable from the start, and German is the first translation planned for the interface.
3. **Other languages** may follow later.

## Core Mechanics & Rulesets

- **English (German Rules / "Brain-Twist"):** English vocabulary following German structure—no spaces under a million and flipped tens/ones (e.g., `oneandtwenty` = `21`), and spaces around `million`. This is the default.
- **German (Authentic):** Standard German compound numbers with the same structure (e.g., `einundzwanzig` = `21`), and spaces around `Million` / `Millionen`.
- **English (Standard):** Traditional English number words without spaces or punctuation for pure speed-reading. Whether to keep it is under review.
- **Later:** Other languages, such as the French and Danish base-20 (vigesimal) counting systems.

A dropdown switches ruleset, and a button switches between light and dark mode. The browser remembers both choices.

## Keypad & Input Rules

- **Unformatted Input:** Digits are entered as a raw, continuous string (`654321`) with no auto-commas.
- **All-or-Nothing Clear:** You can't delete a single digit. `Clear`, `Escape` and `Backspace` all wipe the entire entry.
- **Submit:** `Enter` submits. A wrong answer wipes the entry and you try the same number again, except in Duel.
- **Sudden Death:** In Duel, one wrong answer loses the round.

## How It Works Intro

**How it works** on the start screen teaches English speakers the two rules with one fixed example: no spaces, and swapped tens and ones. It ends with three numbers to try, of 3, 4 and 5 digits. It has no score, clock or share link, and always uses English (German Rules).

## Game Modes

Practice and Time Attack are playable now; the others are planned.

The **daily deck** is ten new numbers each day, played like Practice. Everyone gets the same numbers, whatever ruleset they use. A new deck starts at midnight in the player's own time zone. Your first finished try is the score that counts, saved in your browser; you can replay the deck, but that score stays. Opening a friend's daily link counts as your try for that day.

- **Practice:** Ten numbers with no time limit, growing from 3 to 7 digits.
- **Duel (1v1, or vs. Bot):** Best-of-7 or Best-of-11 head-to-head race.
- **Time Attack (90s):** Solve as many numbers as possible before time runs out. Numbers grow from 3 to 7 digits.
- **Endless:** Starts at 4 digits and scales up into the millions and billions.

## Scoring

While you play, a shrinking bar shows how much speed bonus is left, and a multiplier such as `×1.3` shows your streak.

- **Base:** 10 points per digit.
- **Speed:** up to double for a fast answer. The bonus runs out after 2 seconds per digit.
- **Streak:** 10% more for each number in a row you got right the first time, up to double.
- **Wrong answer:** ends the streak, and that number earns only its base points.

## Terminology

Use these words the same way in the code, the interface and the docs.

| Term | Meaning |
| --- | --- |
| **Prompt** | The spelled-out number shown on screen, such as `einundzwanzig`. |
| **Ruleset** | How numbers are spelled out, such as German (Authentic). |
| **Challenge** | One number in one ruleset. The smallest thing you can share: "you have to try this one". |
| **Deck** | An ordered list of challenges, either generated or hand-picked. Every game is played from a deck. Generated decks never run out; hand-picked decks hold up to 100 challenges. |
| **Seed** | The value a generated deck is built from. The same seed and settings always give the same deck. Hand-picked decks have no seed. |
| **Daily deck** | The generated deck for one calendar day. Its seed is the date. |
| **Challenge ID / Deck ID** | The code that identifies a challenge or deck in a share link. A generated deck's ID includes its seed. IDs don't show the answer, but they aren't secret: someone determined could decode one. |
| **Game mode** | The rules a game is played by: Practice, Duel, Time Attack or Endless. |
| **Intro** | The slides and three try-out numbers behind "How it works". Not a game mode. |
| **Round** | One attempt at one challenge. |
| **Game** | One play-through of a deck in one game mode, from first round to final result. |
| **Lobby** | Where players gather online before a live game. |

We say *deck*, not *set*: "set" is also a common verb, a JavaScript type and a scoring unit in sports.

## Sharing & Competing

- **Share one challenge** or **a whole deck** by link from the result screen, so others play exactly the same numbers. A deck link includes your score to beat. Anyone can edit a link, so that score isn't proof.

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

Practice and Time Attack are playable. Single-player runs entirely in the browser, with no backend.

See [BACKLOG.md](./BACKLOG.md) for planned work and what's next.
