# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 11 | R73 | [More space below the keypad](#more-space-below-the-keypad) | Interface | S | M | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |
| 9 | R58 | [Navigation for My decks, History and the lobby](#navigation-for-my-decks-history-and-the-lobby) | Interface | M | M | — |
| 9 | R63 | [A personal best row for Daily decks](#a-personal-best-row-for-daily-decks) | Gameplay | M | M | — |
| 9 | R67 | [Find a better word than "deck"](#find-a-better-word-than-deck) | Interface | M | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R63 | [A personal best row for Daily decks](#a-personal-best-row-for-daily-decks) | improvement | M | M | — | — |
| 9 | R80 | [Grades in History and the share text](#grades-in-history-and-the-share-text) | improvement | M | M | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R73 | [More space below the keypad](#more-space-below-the-keypad) | improvement | S | M | — | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | limitation | M | M | — | — |
| 9 | R58 | [Navigation for My decks, History and the lobby](#navigation-for-my-decks-history-and-the-lobby) | improvement | M | M | — | — |
| 9 | R67 | [Find a better word than "deck"](#find-a-better-word-than-deck) | improvement | M | M | — | — |
| 9 | R68 | [Revisit the SEO text and share text](#revisit-the-seo-text-and-share-text) | improvement | M | M | — | — |
| 7 | R74 | [Colour for Quit and the deck ID](#colour-for-quit-and-the-deck-id) | improvement | S | L | — | — |
| 7 | R76 | [One shared style for header buttons](#one-shared-style-for-header-buttons) | cleanup | S | L | — | — |
| 7 | R77 | [One shared style for text fields](#one-shared-style-for-text-fields) | cleanup | S | L | — | — |
| 7 | R79 | [Keep shared styles and icons in one place](#keep-shared-styles-and-icons-in-one-place) | cleanup | S | L | — | — |
| 5 | R69 | [Iconography in buttons where it makes sense](#iconography-in-buttons-where-it-makes-sense) | improvement | M | L | — | — |
| 5 | R78 | [Fewer text sizes](#fewer-text-sizes) | cleanup | M | L | — | — |

### Platform

No open items.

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

#### Grades in History and the share text

**Ref:** R80
**Type:** improvement
**Depends:** —
**Why** — Grades make scores from different decks comparable, but only the result screen shows them. History, where a player compares games, and a shared game don't.
**Notes:** Left for later when grades shipped (R72). `gradeOf` in `src/game/grade.ts` needs a whole game, so split off a part that takes a score and the deck's challenges.

- **Saving:** never save the letter, so a change to the limits also regrades old games. History and daily scores have the score and a way to get the deck, so games played before grades existed get one too. If `pointsFor` ever changes, old scores would be compared with a new maximum, so save each game's maximum before doing that.
- **Personal bests:** `stats.ts` saves no deck, so a best grade needs its own number. Save the percentage, unrounded, and keep the highest, because the highest score isn't always the highest percentage. Update the privacy page if this adds a new kind of data.
- **Limits:** one miss halfway costs about 26 points of percentage, so an otherwise perfect game gets an A. Check with real games whether that's too strict.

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
**Type:** limitation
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
**Depends:** —
**Why** — Quit and the deck ID are now plain outlined buttons in the header during a game. A subtle colour would tell them apart from the sound and theme buttons, and show what they do: red for leaving, blue for the deck.
**Notes:** Red is already the colour of a wrong answer (`--warn`), so Quit in red could read as an error, and blue is the accent that the Enter key and the primary buttons use. Use a tint of each, in the border or text only, and check contrast in light and dark mode, and that focus and the copied and failed states still stand out. Decide the colours on the patterns page from R75 first, so the choice is made with all the other colours in view.

#### One shared style for header buttons

**Ref:** R76
**Type:** cleanup
**Depends:** —
**Why** — The buttons in the header look alike, but the same height, border, corners and fill are written out three times, so a change to one is easily missed in the others.
**Notes:** Found with the patterns page (R75). `.header-deck` and `.play-tool` (with `.header .deck-id`) are in `src/shell/Shell.css`, and `.ruleset-button`, `.sound-toggle` and `.theme-toggle` in `src/settings/RulesetPicker.css`. All are 2.75rem high with a 2px border and 4px corners. They also differ for no clear reason: hovering brightens `.header-deck`, but darkens the border of the others, and the text is 0.9375rem in some and 1rem in others. R74 changes the colour of two of them, so doing this first makes that simpler.

#### One shared style for text fields

**Ref:** R77
**Type:** cleanup
**Depends:** —
**Why** — Each form styles its own text fields, with the same border and corners but different heights and text sizes, so the same thing looks slightly different from screen to screen.
**Notes:** Found with the patterns page (R75). The fields are `.deck-field input` (4rem high) and `.copy-by-hand input` (2.75rem) in `src/decks/DeckId.css`, `.type-number input` and `.deck-name input` (3rem) in `src/decks/MyDecks.css`, and `.lobby-field input` (3.25rem) in `src/live/Live.css`. Three of them repeat the red border for a wrong value. Add the shared field to the patterns page.

#### Fewer text sizes

**Ref:** R78
**Type:** cleanup
**Depends:** —
**Why** — The site uses many text sizes that are only a pixel or less apart, such as 13, 13.5 and 14px, or 17, 18 and 19px. Nobody sees the difference, but every new style has to choose between them.
**Notes:** Found with the patterns page (R75), which lists every size and where it's used. Choose a short scale, define it as variables in `src/index.css`, and move the sizes up to 1.5rem onto it first. The large digits are sized to fit their screens, so leave those. Check narrow phones and the German text, which is longer.

#### Keep shared styles and icons in one place

**Ref:** R79
**Type:** cleanup
**Depends:** —
**Why** — Some shared styles are in the file of one screen, so they're hard to find, and changing that screen can change others.
**Notes:** Found with the patterns page (R75). `.small-button` is in `src/decks/MyDecks.css`, but the lobby and published decks use it too. `.button.offer` is in `src/index.css`, with its height in `src/share/Share.css`, which also has `.play-button` and `.button.text.how` for the screens before a game. The theme button draws its icon itself in `src/settings/ThemeToggle.tsx` instead of using `src/shell/icons.tsx`. Move the shared ones to `src/index.css` and `icons.tsx`. Styles in `src/index.css` load first, so check that nothing changes where a screen overrides them.

### Platform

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
