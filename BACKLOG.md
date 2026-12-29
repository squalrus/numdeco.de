# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 11 | R73 | [More space below the keypad](#more-space-below-the-keypad) | Interface | S | M | — |
| 11 | R13 | [Invite-only online duels](#invite-only-online-duels) | Platform | L | H | — |
| 10 | R75 | [A hidden page of visual patterns](#a-hidden-page-of-visual-patterns) | Interface | M | M | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |
| 9 | R58 | [Navigation for My decks, History and the lobby](#navigation-for-my-decks-history-and-the-lobby) | Interface | M | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R63 | [A personal best row for Daily decks](#a-personal-best-row-for-daily-decks) | improvement | M | M | — | — |
| 9 | R72 | [Grades from S+ to F](#grades-from-s-to-f) | feature | M | M | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R73 | [More space below the keypad](#more-space-below-the-keypad) | improvement | S | M | — | — |
| 10 | R75 | [A hidden page of visual patterns](#a-hidden-page-of-visual-patterns) | feature | M | M | — | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | feature | M | M | — | — |
| 9 | R58 | [Navigation for My decks, History and the lobby](#navigation-for-my-decks-history-and-the-lobby) | improvement | M | M | — | — |
| 9 | R67 | [Find a better word than "deck"](#find-a-better-word-than-deck) | improvement | M | M | — | — |
| 9 | R68 | [Revisit the SEO text and share text](#revisit-the-seo-text-and-share-text) | improvement | M | M | — | — |
| 7 | R74 | [Colour for Quit and the deck ID](#colour-for-quit-and-the-deck-id) | improvement | S | L | R75 | — |
| 5 | R69 | [Iconography in buttons where it makes sense](#iconography-in-buttons-where-it-makes-sense) | improvement | M | L | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R13 | [Invite-only online duels](#invite-only-online-duels) | feature | L | H | — | — |
| 7 | R55 | [Save counts and popular decks](#save-counts-and-popular-decks) | feature | L | M | — | — |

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

#### Grades from S+ to F

**Ref:** R72
**Type:** feature
**Depends:** —
**Why** — A score means little without knowing what was possible: the best possible score of a Practice deck ranges from about 1,140 to 1,720, depending on its numbers. A grade tells players at once how well they did, and makes scores from different decks comparable.
**Notes:** The grade comes from the score as a share of the deck's maximum, which is every number answered instantly and right the first time. Add up `pointsFor` in `src/game/game.ts` over the deck's numbers in order. A replay keeps the length of each number, so its maximum is the same. Suggested limits, to adjust with real games:

| Grade | From | For example, with no mistakes |
| --- | --- | --- |
| S+ | 90% | 0.4 s per digit |
| S | 85% | 0.6 s per digit |
| A+ | 75% | 1 s per digit |
| A | 65% | 1.4 s per digit |
| B+ | 57% | 1.7 s per digit |
| B | 50% | 2 s per digit or slower |
| C+ | 45% | — |
| C | 40% | — |
| D | 35% | — |
| F | below 35% | — |

- **Low grades:** without mistakes, a finished game never drops below 50%, however slow. One miss halfway costs about 20 points of percentage, because it ends the streak. A finished Practice game with every number missed once still gets about a third, so F is for that or for quitting early.
- **Saving:** never save the letter, so a change to the limits also regrades old games. Results, history and daily scores already have the score and a way to get the deck, so work the percentage out from those, which also gives games played before this ships a grade. Personal bests (`stats.ts`) save no deck, so a best grade there needs its own number: save the percentage, unrounded, and keep the highest, because the highest score isn't always the highest percentage. If `pointsFor` ever changes, old scores would be compared with a new maximum, so save each game's maximum before doing that.
- **Display:** show the letter, not the percentage, because 88% would look like a flaw in an excellent game. Start with the result screen, then consider History and the share text.
- **Modes:** start with Practice, daily and hand-picked decks. Time Attack and Endless have no maximum, so they'd need fixed score targets, or no grade.
- **Open questions:** should quit games get a grade? How should short hand-picked decks work? With one number there's no streak, so even a missed answer gets 50%.
- Add "Grade" to the terminology table in the README first, and use the same letters in German.

### Interface

#### Navigation for My decks, History and the lobby

**Ref:** R58
**Type:** improvement
**Depends:** —
**Why** — My decks and History can only be reached from the small row of buttons under the start screen's modes. Someone who has built decks or played a lot has no obvious way to get to them from other screens, and on phones the header is already full with the language picker and Play a deck. The lobby deserves a prominent place there too: today only Play with friends on the start screen leads to it, and someone who leaves the page mid-lobby has no obvious way back.
**Notes:** Two options: a sub-navigation row shown on every screen, or a profile dropdown in the header. Choose after trying both on a phone and a desktop. Keep the addresses (`/my-decks`, `/history` and their German versions), which the navigation tests check, so only the way to reach them changes. On phones the header has no room for another button: `src/shell/Shell.css` already shortens names below 23.375rem. The start screen's More row (My decks, How it works, History) changes with this, and How it works must stay easy to find. Check that Back and Forward still behave. The lobby entry depends on whether the player is in one: if so, it goes to that lobby, with an option to leave it; if not, it goes to `/lobby` to join or create one. `src/live/membership.ts` already keeps the player's place for the open tab, but `readMembership` needs the code, so add a way to read it without one. Lobbies end after 24 hours at the latest, so a saved place may lead to one that's gone.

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

Chad's own pitch to friends (December 2026) is a good starting point for the link preview, the About page and How it works:

- **The hook:** German numbers written out are crazy. 777,777 is "siebenhundertsiebenundsiebzigtausendsiebenhundertsiebenundsiebzig".
- **The origin:** a game show where the challenge was just to type the digits of a written number, fast and correct.
- **The twist:** the same rules, with English words.

The start page's description and the friend's link preview explain the game but don't show such a number, so a long one may work better there. It has 65 letters, so check that it fits the 160 characters with the rest. About already tells the origin and shows a long number, so compare the two before changing it. How it works teaches with one fixed example, 47,583, so 777,777 could open or close it instead of replacing that.

#### Decide on a German Impressum (legal notice)

**Ref:** R54
**Type:** feature
**Depends:** —
**Why** — German law requires many business websites to have a legal notice (Impressum) with a postal address and a quick way to reach the publisher. The pages under `/de/` are clearly aimed at Germany, so the site may need one, and a missing one can lead to a formal legal warning.
**Notes:** A decision before it is a feature: does the site need one, given that the publisher is a US company? That needs legal advice, and an address Chad is willing to publish. If yes, it's a page at `/de/impressum`, linked from the footer on German pages, with its title and description under `pages` in `src/text/de.ts` and its address in `src/pages/address.ts`, `netlify.toml` and `public/sitemap.xml`. The postal address must be one where legal mail arrives, so a PO box isn't enough, and it must not be published without asking Chad. Check the privacy page's wording on the contact address at the same time.


#### Iconography in buttons where it makes sense

**Ref:** R69
**Type:** improvement
**Depends:** —
**Why** — Most buttons are text only, so a player has to read each one to know what it does. Some actions have a familiar symbol, such as a circular arrow for Replay, and a symbol next to the words makes the buttons quicker to scan, especially on phones.
**Notes:** Start with the buttons that have a clear, common symbol: Replay ("Play again for fun" in History, and "Play again" on the result screen), Share, Save deck, Quit, and Back. Use the icon set in `src/shell/icons.tsx`, which already has check, copy, cross, down and help icons, and follow its size and stroke. Only add an icon where the word stays: an icon alone needs an accessible label, and the German text must work too. Leave out icons where none is obvious, such as Play. Check that the icon doesn't shift the text on narrow phones.


#### More space below the keypad

**Ref:** R73
**Type:** improvement
**Depends:** —
**Why** — On the playing screen the keypad sits close to the bottom edge of the window, so it feels cramped, and the bottom of the page is hard to tell from the keypad's own edge.
**Notes:** The keypad is the last part of `.digit-entry` in `src/entry/DigitEntry.css`, inside `.play` in `src/game/Play.css`, which fills the height with `max-height: 53rem` and has only 0.5rem of bottom padding on phones and 1rem on wide screens. Add space below the keypad, and take it from the number's area so the number stays in place. Check short phones in portrait and landscape (`max-height: 43.75rem`), and desktop windows: it was reported at 1919 × 906, where the keypad ends about 16px above the bottom.

#### Colour for Quit and the deck ID

**Ref:** R74
**Type:** improvement
**Depends:** R75
**Why** — Quit and the deck ID are now plain outlined buttons in the header during a game. A subtle colour would tell them apart from the sound and theme buttons, and show what they do: red for leaving, blue for the deck.
**Notes:** Red is already the colour of a wrong answer (`--warn`), so Quit in red could read as an error, and blue is the accent that the Enter key and the primary buttons use. Use a tint of each, in the border or text only, and check contrast in light and dark mode, and that focus and the copied and failed states still stand out. Decide the colours on the patterns page from R75 first, so the choice is made with all the other colours in view.

#### A hidden page of visual patterns

**Ref:** R75
**Type:** feature
**Depends:** —
**Why** — The site's buttons, colours, icons, spacing and text sizes are spread over many CSS files, so it's hard to see where a pattern is used, what it means, and where the same thing is styled differently. One page with every pattern, and its purpose, would show the inconsistencies and where styles could be shared.
**Notes:** Use a page at an address nobody links to, such as `/style` (with `/de/style` if needed), added as a hidden page like `playDeck` in `UNLISTED` in `src/pages/address.ts`, with `noindex` and no entry in `public/sitemap.xml`. It shows each shared class (`.button`, `.button.primary`, `.button.text`, `.button.offer`, `.small-button`, `.icon`, `.quiet`), each colour from `src/index.css` in both themes, each icon from `src/shell/icons.tsx`, and the type sizes. For each, write what it's for, and where it's used (search for the class in `src/`). Anyone with the link can see it, so decide whether it ships in the production build or only in development. The page is for designers, so its text can stay in English, but say that it does. Use it to find duplicates, such as buttons styled in more than one place, and record the findings as new backlog items.

### Platform

#### Invite-only online duels

**Ref:** R13
**Type:** feature
**Depends:** —
**Why** — Racing friends to each number is the closest match to the TV show.
**Notes:** A game mode in the lobby from R56, for two or more players. Everyone sees each prompt at the same moment.

- **Points:** the first right answer wins the point. A wrong answer puts that player out for that number, and if only one player is left, they get the point. With two players, that is exactly the rule in Schlag den Star. If nobody answers in time, nobody scores.
- **Between numbers:** a short pause shows who won the point and how fast, then the next number starts by itself.
- **Length:** the host sets "First to N points" before the start. With two players, first to 4 is a best-of-7 and first to 6 a best-of-11.
- **Fair timing:** the server decides who was first, allowing for each player's network delay. Send each number only when its round starts, so nobody can look ahead.

#### Save counts and popular decks

**Ref:** R55
**Type:** feature
**Depends:** —
**Why** — Someone who builds a deck would like to know that others saved and finished it, and players would like to find good decks to play.
**Notes:** Builds on saving decks in the browser (R19) and the Cloudflare Worker and storage from R35. Suggested order: first count per deck and show the counts on it, then a list of popular decks. The server keeps three totals per deck ID: first tries started, first tries completed, and saves. Saves and completions decide which decks are popular. It stores no individual runs, scores or player IDs, so no accounts are needed. The ID already contains all the deck's numbers. The browser knows whether a try is the first and whether the deck is saved, so it reports each only once, and removing a saved deck takes its save back. For now, the popular list is opt-in: it shows only decks their maker chose to publish, since a deck sent to one friend isn't meant for everyone. Chad is still thinking about this, so confirm it first. Open question: should decks that aren't published be counted at all? Counts can be faked, so limit repeats, and don't rank players or scores: the global leaderboard was dropped in December 2026 because cheaters would spoil it. Keep names out of public lists, or they need moderating. The privacy page now says decks and scores stay in the browser, so update it. Keep these totals in their own table, apart from R35's private ones, because they're public and tied to a deck ID. Idea from Chad: thumbs up and down on a deck, stored and shown the same way, on a public page of deck stats.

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
