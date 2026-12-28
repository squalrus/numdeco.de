import { dailyScore, dayOfDeck, saveDailyScore } from '../daily/daily'
import type { Deck } from '../decks/deck'
import { deckId } from '../decks/ids'
import { accuracy, type Game, type Mark } from '../game/game'
import type { ModeId } from '../game/modes'
import { readSetting, saveSetting } from '../settings/storage'

/** The first finished game of a deck in one mode. Later games never change it. */
export interface RecordedResult {
  score: number
  /** Missing for daily decks played before the details were saved. */
  details?: {
    /** When the game finished, in milliseconds since 1970. */
    at: number
    ms: number
    accuracy: number
    marks: readonly Mark[]
  }
}

const RESULTS_KEY = 'results'
/** Raise this when the saved shape changes. */
const FORMAT = 1
const MAX_SAVED = 200

type Saved = [at: number, score: number, ms: number, accuracy: number, marks: string]

const MARK_LETTERS: Record<string, Mark> = { f: 'fast', s: 'slow', r: 'retried' }

export function recordedResult(deck: Deck, modeId: ModeId): RecordedResult | undefined {
  const saved = readResults()[keyOf(deck, modeId)]
  if (isSaved(saved)) {
    const [at, score, ms, accuracy, letters] = saved
    const marks = [...letters].map((letter) => MARK_LETTERS[letter]!)
    return { score, details: { at, ms, accuracy, marks } }
  }
  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  const score = day === undefined ? undefined : dailyScore(day)
  return score === undefined ? undefined : { score }
}

/** Records a finished game, unless this deck already has a result in this mode. */
export function recordResult(game: Game, modeId: ModeId): void {
  if (game.finishedAt === undefined || recordedResult(game.deck, modeId)) return
  const saved: Saved = [
    Date.now(),
    game.score,
    Math.round(game.finishedAt - game.startedAt),
    accuracy(game),
    game.marks.map((mark) => mark[0]).join(''),
  ]
  const results = Object.entries({ ...readResults(), [keyOf(game.deck, modeId)]: saved })
  saveSetting(
    RESULTS_KEY,
    // Keys keep the order they were added in, so this drops the oldest.
    JSON.stringify({ format: FORMAT, results: Object.fromEntries(results.slice(-MAX_SAVED)) }),
  )
  // Kept apart, so a daily score survives when its details are dropped.
  const day = modeId === 'practice' ? dayOfDeck(game.deck) : undefined
  if (day !== undefined) saveDailyScore(day, game.score)
}

/** The same numbers in another ruleset count as the same deck. */
function keyOf(deck: Deck, modeId: ModeId): string {
  if (deck.kind === 'picked') return `${modeId}:${deckId(deck, modeId)}`
  const { seed, minDigits, maxDigits, growEvery } = deck
  return `${modeId}:${seed}:${minDigits}-${maxDigits}-${growEvery}`
}

function readResults(): Record<string, unknown> {
  try {
    const saved: unknown = JSON.parse(readSetting(RESULTS_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return {}
    const { format, results } = saved as { format?: unknown; results?: unknown }
    return format === FORMAT && typeof results === 'object' && results !== null ? { ...results } : {}
  } catch {
    return {}
  }
}

function isSaved(value: unknown): value is Saved {
  return (
    Array.isArray(value) &&
    value.length === 5 &&
    value.slice(0, 4).every((part) => typeof part === 'number') &&
    typeof value[4] === 'string' &&
    /^[fsr]*$/.test(value[4])
  )
}
