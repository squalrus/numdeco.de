import type { ReactNode } from 'react'
import { dailyDeck } from '../daily/daily'
import { generateDeck, type PickedDeck } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import type { Mark } from '../game/game'
import { MODES, type ModeId } from '../game/modes'
import { DeckCard } from '../results/DeckCard'
import type { RecordedResult } from '../results/results'
import { ReplayIcon } from '../shell/icons'

const rulesetId = 'englishGermanRules'
const AT = new Date(2026, 11, 30).getTime()
const deckOf = (modeId: ModeId): DeckInMode => ({
  deck: generateDeck({ ...MODES[modeId].settings, rulesetId }, 5),
  modeId,
})
const DAILY: DeckInMode = { deck: dailyDeck('2026-12-30', rulesetId), modeId: 'practice' }
const PICKED_DECK: PickedDeck = {
  kind: 'picked',
  challenges: [21, 342, 5_861, 27_594, 100_010, 7].map((value) => ({ value, rulesetId })),
}

function resultOf(score: number, marks: string, ms: number, accuracy: number, quit = false): RecordedResult {
  const names: Record<string, Mark> = { f: 'fast', s: 'slow', r: 'retried' }
  return { score, details: { at: AT, ms, accuracy, marks: [...marks].map((letter) => names[letter]!), quit } }
}

const PLAY = (
  <button type="button" className="button primary">
    Play
  </button>
)
const SEE_RESULT = (
  <button type="button" className="button primary">
    See result
  </button>
)
const REPLAY = (
  <button type="button" className="button primary">
    <ReplayIcon />
    Play again for fun
  </button>
)

interface Sample {
  name: string
  purpose: string
  card: ReactNode
}

const GOOD = resultOf(987, 'ffffffffff', 65_600, 100)

/** The deck card with every kind of game and result, from fixed games. */
export const DECK_CARDS: readonly Sample[] = [
  {
    name: 'Today’s deck, on the home screen and above the calendar',
    purpose: 'The compact card, with a smaller score and without the key to the squares.',
    card: (
      <DeckCard {...DAILY} result={GOOD} played={41} likes={12} liked isCompact action={SEE_RESULT}>
        <h2>Daily deck</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Not played yet',
    purpose: 'A deck opened on the site. The digits stay unlit until there’s a score. Only daily decks have counts.',
    card: (
      <DeckCard
        {...DAILY}
        played={41}
        likes={12}
        note={<p className="quiet">Practice · 10 numbers · English</p>}
        action={PLAY}
      >
        <h2>Daily deck</h2>
      </DeckCard>
    ),
  },
  {
    name: 'A game mode',
    purpose: 'Before a new game. Its deck is only made once it starts, so there’s no ID and nothing to like or share.',
    card: (
      <DeckCard modeId="endless" note={<p className="quiet">Quick answers in a row score the most.</p>} action={PLAY}>
        <h2>New deck</h2>
      </DeckCard>
    ),
  },
  {
    name: 'From a friend',
    purpose: 'A deck opened from a shared link, with the friend’s score in place of the player’s.',
    card: (
      <DeckCard
        {...deckOf('timeAttack')}
        scoreToBeat={2384}
        action={PLAY}
        note={<p className="quiet">Time Attack · 90 seconds · English</p>}
      >
        <h2>Time Attack</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Daily deck, played before',
    purpose: 'A deck that already has a recorded score, opened from the home screen, a link or the calendar.',
    card: (
      <DeckCard
        {...DAILY}
        result={GOOD}
        played={41}
        likes={12}
        note={<p className="quiet">Played Wed 30 Dec</p>}
        action={REPLAY}
      >
        <h2>Daily deck</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Practice, just finished',
    purpose: 'The result screen, here with a new best and every kind of mark.',
    card: (
      <DeckCard
        {...deckOf('practice')}
        result={resultOf(1039, 'fffrfsffsf', 64_000, 91)}
        note={<p className="stands-out">New personal best! Before: 877</p>}
      >
        <h2>Practice</h2>
      </DeckCard>
    ),
  },
  {
    name: 'With a score to beat',
    purpose: 'After a friend’s link. The last fact is the friend’s score. With four, they take two rows on a phone.',
    card: (
      <DeckCard
        {...deckOf('practice')}
        result={resultOf(875, 'fffffffffs', 64_000, 100)}
        scoreToBeat={820}
        note={<p className="stands-out">You beat 820!</p>}
      >
        <h2>Practice</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Time Attack',
    purpose: 'Against the clock there’s no grade, and the count of numbers takes the place of the time.',
    card: (
      <DeckCard {...deckOf('timeAttack')} result={resultOf(2384, 'fffsffffrffffsffff', 90_000, 95)}>
        <h2>Time Attack</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Endless',
    purpose: 'The widest score and the longest pattern to expect.',
    card: (
      <DeckCard {...deckOf('endless')} result={resultOf(12_480, 'ffffffsfffrffffsffffffsffrffsfsr', 214_000, 91)}>
        <h2>Endless</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Hand-picked deck',
    purpose: 'Its own count of numbers, and no ID, because that’s too long to show.',
    card: (
      <DeckCard deck={PICKED_DECK} modeId="practice" result={resultOf(412, 'fsffrf', 38_200, 86)}>
        <h2>Hand-picked deck</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Quit',
    purpose: 'A first try that was stopped early counts, but gets no grade.',
    card: (
      <DeckCard
        {...DAILY}
        result={resultOf(184, 'ffs', 21_000, 100, true)}
        note={<p className="quiet">Played Wed 30 Dec · Quit</p>}
      >
        <h2>Daily deck</h2>
      </DeckCard>
    ),
  },
  {
    name: 'Without details',
    purpose: 'Only the score is left for a daily deck once its details are no longer saved.',
    card: (
      <DeckCard {...DAILY} result={{ score: 700 }}>
        <h2>Daily deck</h2>
      </DeckCard>
    ),
  },
]
