export interface ChangelogEntry {
  version: string
  /** Such as "2026-12-28". */
  date: string
  /** One line for players, under 75 characters. CHANGELOG.md has the full detail. */
  summary: string
}

/** Every release, newest first. A test checks that this matches the headings in CHANGELOG.md. */
export const CHANGELOG_ENTRIES: readonly ChangelogEntry[] = [
  { version: '1.0.13', date: '2026-12-31', summary: 'Leave a race or duel before your first answer, and it isn’t saved as quit' },
  { version: '1.0.12', date: '2026-12-31', summary: 'Popular decks show how many finished with a small tick' },
  { version: '1.0.11', date: '2026-12-31', summary: 'Finished games and likes now count even if your connection drops' },
  { version: '1.0.10', date: '2026-12-31', summary: 'Finish a deck for the first time in a race, and it counts as finished' },
  { version: '1.0.9', date: '2026-12-31', summary: 'A game you quit before your first answer no longer counts as quit' },
  { version: '1.0.8', date: '2026-12-30', summary: 'Popular decks show more daily decks, and likes count for more' },
  { version: '1.0.7', date: '2026-12-30', summary: 'Recent daily decks also show how each of your numbers went' },
  { version: '1.0.6', date: '2026-12-30', summary: 'The calendar of daily decks shows how each of your numbers went' },
  { version: '1.0.5', date: '2026-12-30', summary: 'Shared scores look tidier: even squares, or just the picture' },
  { version: '1.0.4', date: '2026-12-30', summary: 'Feel and hear each key: clearer key sounds, and vibration on Android' },
  { version: '1.0.3', date: '2026-12-30', summary: 'Fixed: the keypad could miss a tap, above all when typing fast' },
  { version: '1.0.2', date: '2026-12-30', summary: 'Behind the scenes: the code is now open source, under the MIT license' },
  { version: '1.0.1', date: '2026-12-30', summary: 'Fixed: invitations and shared games could arrive without their link' },
  { version: '1.0.0', date: '2026-12-30', summary: 'Num Decode has launched! Thanks for playing' },
  { version: '0.28.0', date: '2026-12-30', summary: 'Duels: everyone answers, then see who was fastest. And a new lobby look' },
  { version: '0.27.0', date: '2026-12-30', summary: 'A fresh look, a countdown before each game, and a page for every deck' },
  { version: '0.26.1', date: '2026-12-30', summary: 'Behind the scenes: tidier tests, and unused leftovers removed' },
  { version: '0.26.0', date: '2026-12-30', summary: 'Earn a coin for every game you finish, and buy new themes and sounds' },
  { version: '0.25.0', date: '2026-12-30', summary: 'History is now Stats: see your progress and the numbers you miss most' },
  { version: '0.24.0', date: '2026-12-30', summary: 'Popular decks stand out more, and show how many finished daily decks' },
  { version: '0.23.0', date: '2026-12-29', summary: 'Like any deck the game makes, and find popular ones by type of game' },
  { version: '0.22.0', date: '2026-12-29', summary: 'Easier to get around, a new start screen, and likes for daily decks' },
  { version: '0.21.0', date: '2026-12-29', summary: 'Grades from S+ to F show how well you played a deck' },
  { version: '0.20.0', date: '2026-12-29', summary: 'Duels: be the first of your friends to answer each number' },
  { version: '0.19.0', date: '2026-12-29', summary: 'Publish your decks, and find and play popular ones' },
  { version: '0.18.0', date: '2026-12-29', summary: 'Behind the scenes: counting visits and games, but not people' },
  { version: '0.17.1', date: '2026-12-29', summary: 'The header stays while you play, and History is tidier' },
  { version: '0.17.0', date: '2026-12-29', summary: 'Play with friends: race through the same deck, live' },
  { version: '0.16.0', date: '2026-12-29', summary: 'Build and save decks, a new start screen, and graphs in History' },
  { version: '0.15.0', date: '2026-12-28', summary: 'German has its own address, /de/, and there’s a privacy page' },
  { version: '0.14.2', date: '2026-12-28', summary: 'A simpler start screen for first-time visitors' },
  { version: '0.14.1', date: '2026-12-28', summary: 'A fuller About page, and better link previews' },
  { version: '0.14.0', date: '2026-12-28', summary: 'Sounds, a German interface and less predictable numbers' },
  { version: '0.13.0', date: '2026-12-28', summary: 'Endless mode, personal bests and this page' },
  { version: '0.12.0', date: '2026-12-28', summary: 'History lists every game you finish' },
  { version: '0.11.1', date: '2026-12-28', summary: 'Short deck IDs and links; play any deck by its ID' },
  { version: '0.11.0', date: '2026-12-28', summary: 'New design, past daily decks and recorded scores' },
  { version: '0.10.0', date: '2026-12-28', summary: 'Daily deck: ten new numbers every day' },
  { version: '0.9.0', date: '2026-12-28', summary: 'How it works; English with German rules is the default' },
  { version: '0.8.0', date: '2026-12-28', summary: 'Alarm-clock digits and a cleaner look' },
  { version: '0.7.0', date: '2026-12-28', summary: 'Now online; share a game and your score by link' },
  { version: '0.6.0', date: '2026-12-28', summary: 'Behind the scenes: getting ready to go online' },
  { version: '0.5.0', date: '2026-12-28', summary: 'Time Attack; see your speed bonus and streak' },
  { version: '0.4.0', date: '2026-12-28', summary: 'Practice, the first mode you can play' },
  { version: '0.3.0', date: '2026-12-28', summary: 'Keypad, number languages, and light and dark mode' },
  { version: '0.2.0', date: '2026-12-27', summary: 'Behind the scenes: spelling out numbers in three ways' },
  { version: '0.1.0', date: '2026-12-27', summary: 'Behind the scenes: a first page' },
  { version: '0.0.1', date: '2026-12-27', summary: 'Behind the scenes: the plan for the game' },
]
