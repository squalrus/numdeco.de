import { challengeAt } from '../decks/deck'
import { accuracy, type Game } from '../game/game'
import { MODE_IDS, MODES, type ModeId } from '../game/modes'
import { RULESETS, type RulesetId } from '../numbers/numberToWords'
import { readSetting, saveSetting } from '../settings/storage'
import { decimal, type Text } from '../text/text'

/**
 * Personal bests in one game mode and ruleset. Only the first try of a generated deck counts:
 * a replay's numbers are known, and a hand-picked deck can be as easy as someone likes.
 */
export interface Stats {
  /** Decks played. */
  decks: number
  score: number
  accuracy: number
  /** The fastest game, in milliseconds. Only means something in modes with a fixed length. */
  ms: number
  /** Most numbers solved. Only means something in modes against the clock. */
  numbers: number
}

export interface StatsInMode extends Stats {
  modeId: ModeId
  rulesetId: RulesetId
}

const STATS_KEY = 'stats'
/** Raise this when the saved shape changes. */
const FORMAT = 2
/** Practice and Time Attack had easier numbers then, so only its Endless bests still count. */
const EASIER_FORMAT = 1

type Saved = [decks: number, score: number, accuracy: number, ms: number, numbers: number]
type AllStats = Record<string, Stats>

export function statsFor(modeId: ModeId, rulesetId: RulesetId): Stats | undefined {
  return readStats()[keyOf(modeId, rulesetId)]
}

/** The stats of every mode and ruleset played so far. */
export function allStats(): StatsInMode[] {
  const stats = readStats()
  return MODE_IDS.flatMap((modeId) =>
    (Object.keys(RULESETS) as RulesetId[]).flatMap((rulesetId) => {
      const found = stats[keyOf(modeId, rulesetId)]
      return found ? [{ ...found, modeId, rulesetId }] : []
    }),
  )
}

/** Counts a finished game. One the player quit doesn't count, because its time and accuracy mean little. */
export function addToStats(game: Game, modeId: ModeId, replay: boolean): void {
  if (game.finishedAt === undefined || game.quit || replay || game.deck.kind === 'picked') return
  const { rulesetId } = challengeAt(game.deck, 0)!
  const stats = readStats()
  add(stats, keyOf(modeId, rulesetId), {
    decks: 1,
    score: game.score,
    accuracy: accuracy(game),
    ms: Math.round(game.finishedAt - game.startedAt),
    numbers: game.round,
  })
  const saved = Object.entries(stats).map(([key, { decks, score, accuracy, ms, numbers }]) => {
    const values: Saved = [decks, score, accuracy, ms, numbers]
    return [key, values]
  })
  saveSetting(STATS_KEY, JSON.stringify({ format: FORMAT, stats: Object.fromEntries(saved) }))
}

/** For example "3 decks · 41.2 s · 90%", with the best of each. */
export function statsText(t: Text, { modeId, decks, ms, numbers, accuracy }: StatsInMode): string {
  const best = 'timeLimit' in MODES[modeId].limits ? t.numbers(numbers) : `${decimal(t, ms / 1000)} s`
  return `${t.decks(decks)} · ${best} · ${accuracy}%`
}

function keyOf(modeId: ModeId, rulesetId: RulesetId): string {
  return `${modeId}:${rulesetId}`
}

function add(stats: AllStats, key: string, game: Stats): void {
  const old = stats[key]
  stats[key] = old
    ? {
        decks: old.decks + game.decks,
        score: Math.max(old.score, game.score),
        accuracy: Math.max(old.accuracy, game.accuracy),
        ms: Math.min(old.ms, game.ms),
        numbers: Math.max(old.numbers, game.numbers),
      }
    : game
}

function readStats(): AllStats {
  try {
    const saved: unknown = JSON.parse(readSetting(STATS_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return {}
    const { format, stats } = saved as { format?: unknown; stats?: unknown }
    if (typeof stats !== 'object' || stats === null) return {}
    if (format !== FORMAT && format !== EASIER_FORMAT) return {}
    return Object.fromEntries(
      Object.entries(stats).flatMap(([key, value]: [string, unknown]) => {
        if (!isSaved(value) || (format === EASIER_FORMAT && !key.startsWith('endless:'))) return []
        const [decks, score, accuracy, ms, numbers] = value
        return [[key, { decks, score, accuracy, ms, numbers }]]
      }),
    )
  } catch {
    return {}
  }
}

function isSaved(value: unknown): value is Saved {
  return Array.isArray(value) && value.length === 5 && value.every((part) => typeof part === 'number')
}
