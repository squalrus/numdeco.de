# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

**Audience:** English speakers first, playing English with German rules. German is second, and other languages come later. See [Who It's For](./README.md#who-its-for).

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 15 | R89 | [Find out why the keypad misses the first press](#find-out-why-the-keypad-misses-the-first-press) | Gameplay | S | H | — |
| 11 | R90 | [Vibrate on keypad presses](#vibrate-on-keypad-presses) | Gameplay | S | M | — |
| 11 | R91 | [Fix or remove the squares in shared messages](#fix-or-remove-the-squares-in-shared-messages) | Interface | S | M | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | Interface | M | M | — |
| 9 | R92 | [Show each day's pattern in the calendar](#show-each-days-pattern-in-the-calendar) | Interface | M | M | — |

---

## 🧭 By domain

### Number engine

No open items.

### Gameplay

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 15 | R89 | [Find out why the keypad misses the first press](#find-out-why-the-keypad-misses-the-first-press) | bug | S | H | — | — |
| 11 | R90 | [Vibrate on keypad presses](#vibrate-on-keypad-presses) | feature | S | M | — | — |

### Interface

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | R91 | [Fix or remove the squares in shared messages](#fix-or-remove-the-squares-in-shared-messages) | improvement | S | M | — | — |
| 9 | R54 | [Decide on a German Impressum (legal notice)](#decide-on-a-german-impressum-legal-notice) | limitation | M | M | — | — |
| 9 | R92 | [Show each day's pattern in the calendar](#show-each-days-pattern-in-the-calendar) | feature | M | M | — | — |
| 5 | R87 | [Move the privacy page to Markdown](#move-the-privacy-page-to-markdown) | improvement | M | L | — | — |

### Platform

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | R84 | [Consider IndexedDB for game records](#consider-indexeddb-for-game-records) | limitation | M | L | — | — |

---

## 📝 Open

### Number engine

### Gameplay

#### Find out why the keypad misses the first press

**Ref:** R89
**Type:** bug
**Depends:** —
**Issue:** [#39](https://github.com/squalrus/numdeco.de/issues/39) (part)
**Why** — The first press on the on-screen keypad sometimes doesn't register. In a game about speed, a lost digit costs time or turns a right answer into a wrong one.
**Notes:** Reproduce it on a phone first. A likely cause, not yet tested: the keys in `src/entry/DigitEntry.tsx` respond to `onClick`, so a tap that slides off the key is lost. Reacting to `onPointerDown` might fix that, but a press must not count twice, and keyboard and screen reader clicks must keep working. Also check the moment the countdown ends and the keypad appears.

#### Vibrate on keypad presses

**Ref:** R90
**Type:** feature
**Depends:** —
**Issue:** [#39](https://github.com/squalrus/numdeco.de/issues/39) (part)
**Why** — A short vibration confirms a press on the on-screen keypad without looking away from the number.
**Notes:** `press` in `src/entry/DigitEntry.tsx` also handles the physical keyboard, so vibrate only for the on-screen keys. Check browser support for `navigator.vibrate` first: Safari on iPhone is believed not to have it, so this may only work on Android. Open question: does it follow the sound setting or need one of its own? A new saved setting means updating the privacy page.

### Interface

#### Fix or remove the squares in shared messages

**Ref:** R91
**Type:** improvement
**Depends:** —
**Issue:** [#38](https://github.com/squalrus/numdeco.de/issues/38)
**Why** — The pattern in a shared message (`■◧□`) looks uneven, because the symbols have different shapes in some fonts. The score picture already shows the pattern.
**Notes:** The symbols are in `src/results/pattern.ts`, and `src/share/shareText.ts` adds them to the message. Decide between removing them and using symbols of one size, such as emoji squares. The picture only goes along where the browser can share files, so removing them leaves copied messages without a pattern. Update the tests in `src/share/sharing.test.tsx` and `src/results/results.test.ts`, and the Pattern and sharing text in README.md.

#### Show each day's pattern in the calendar

**Ref:** R92
**Type:** feature
**Depends:** —
**Issue:** [#37](https://github.com/squalrus/numdeco.de/issues/37)
**Why** — The calendar of past days shows only a score for each day. A small pattern would show at a glance how each game went.
**Notes:** A row of ten bars for each played day, one per number, each 1 × 8 pixels: green for fast, white for slow and red for retried. `src/daily/Calendar.tsx` shows only `dailyScore` today; the marks are in the recorded result's details (`src/results/results.ts`). Older days may have no details, and a game that was quit has fewer marks, so both need a fallback. Check that the colours can be seen in every theme, white on light ones above all, and that the pattern doesn't rely on colour alone.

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
