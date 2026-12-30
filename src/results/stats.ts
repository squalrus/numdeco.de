import { dailyDeck, dayOfDeck, daysPlayed } from '../daily/daily'
import { challengeAt } from '../decks/deck'
import { accuracy, type Game } from '../game/game'
import { percentOf, savedPercent } from '../game/grade'
import { MODES, type ModeId } from '../game/modes'
import { RULESETS, type RulesetId } from '../numbers/numberToWords'
import { readSetting, saveSetting } from '../settings/storage'
import { decimal, type Text } from '../text/text'
import { pastGames } from './history'
import { SCORED_TYPES, type ScoredType } from './overview'
import { typeOf } from './plays'
import { recordedResult } from './results'

/**
 * Personal bests in one type of game and ruleset. A daily deck counts as Daily, also when it's
 * played on a later day. Only the first try of a generated deck counts: a replay's numbers are
 * known, and a hand-picked deck can be as easy as someone likes.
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
  /** The best share of a deck's highest score, which the grade comes from. Missing if no game had one. */
  percent?: number
}

export interface StatsOfType extends Stats {
  type: ScoredType
  rulesetId: RulesetId
}

const STATS_KEY = 'stats'
/** Raise this when the saved shape changes. */
const FORMAT = 3
/** Daily decks counted as Practice then. */
const DAILY_IN_PRACTICE_FORMAT = 2
/** Practice and Time Attack had easier numbers then, so only its Endless bests still count. */
const EASIER_FORMAT = 1

type Saved = [decks: number, score: number, accuracy: number, ms: number, numbers: number, percent?: number]
type AllStats = Record<string, Stats>

export function statsFor(type: ScoredType, rulesetId: RulesetId): Stats | undefined {
  return readStats()[keyOf(type, rulesetId)]
}

/** The stats of every type of game and ruleset played so far. */
export function allStats(): StatsOfType[] {
  const stats = readStats()
  return SCORED_TYPES.flatMap((type) =>
    RULESET_IDS.flatMap((rulesetId) => {
      const found = stats[keyOf(type, rulesetId)]
      return found ? [{ ...found, type, rulesetId }] : []
    }),
  )
}

/**
 * Counts a finished game. One the player quit doesn't count, because its time and accuracy mean
 * little. Call this before saving the game anywhere else, or bests from an older version, which
 * are worked out from the saved games, would count it twice.
 */
export function addToStats(game: Game, modeId: ModeId, replay: boolean): void {
  if (game.finishedAt === undefined || game.quit || replay) return
  const type = typeOf({ deck: game.deck, modeId })
  if (type === 'picked') return
  const { rulesetId } = challengeAt(game.deck, 0)!
  const stats = readStats()
  add(stats, keyOf(type, rulesetId), {
    decks: 1,
    score: game.score,
    accuracy: accuracy(game),
    ms: Math.round(game.finishedAt - game.startedAt),
    numbers: game.round,
    percent: percentOf(game),
  })
  const saved = Object.entries(stats).map(([key, { decks, score, accuracy, ms, numbers, percent }]) => {
    const values: Saved = [decks, score, accuracy, ms, numbers]
    if (percent !== undefined) values.push(percent)
    return [key, values]
  })
  saveSetting(STATS_KEY, JSON.stringify({ format: FORMAT, stats: Object.fromEntries(saved) }))
}

/** For example "3 decks · 41.2 s · 90%", with the best of each. */
export function statsText(t: Text, { type, decks, ms, numbers, accuracy }: StatsOfType): string {
  const hasClock = type !== 'daily' && 'timeLimit' in MODES[type].limits
  return `${t.decks(decks)} · ${hasClock ? t.numbers(numbers) : `${decimal(t, ms / 1000)} s`} · ${accuracy}%`
}

const RULESET_IDS = Object.keys(RULESETS) as RulesetId[]

function keyOf(type: ScoredType, rulesetId: RulesetId): string {
  return `${type}:${rulesetId}`
}

function add(stats: AllStats, key: string, game: Stats): void {
  const old = stats[key]
  stats[key] = old ? { decks: old.decks + game.decks, ...bestOf([old, game]) } : game
}

/** The best of each, whichever game it's from. */
function bestOf(games: readonly Omit<Stats, 'decks'>[]): Omit<Stats, 'decks'> {
  const percents = games.flatMap(({ percent }) => percent ?? [])
  return {
    score: Math.max(...games.map(({ score }) => score)),
    accuracy: Math.max(...games.map(({ accuracy }) => accuracy)),
    ms: Math.min(...games.map(({ ms }) => ms)),
    numbers: Math.max(...games.map(({ numbers }) => numbers)),
    percent: percents.length > 0 ? Math.max(...percents) : undefined,
  }
}

function readStats(): AllStats {
  try {
    const saved: unknown = JSON.parse(readSetting(STATS_KEY) ?? 'null')
    if (saved === null) return separateDaily({})
    if (typeof saved !== 'object') return {}
    const { format, stats } = saved as { format?: unknown; stats?: unknown }
    if (typeof stats !== 'object' || stats === null) return {}
    if (format !== FORMAT && format !== DAILY_IN_PRACTICE_FORMAT && format !== EASIER_FORMAT) return {}
    const read = Object.fromEntries(
      Object.entries(stats).flatMap(([key, value]: [string, unknown]) => {
        if (!isSaved(value) || (format === EASIER_FORMAT && !key.startsWith('endless:'))) return []
        const [decks, score, accuracy, ms, numbers, percent] = value
        return [[key, { decks, score, accuracy, ms, numbers, percent }]]
      }),
    )
    return format === FORMAT ? read : separateDaily(read)
  } catch {
    return {}
  }
}

/**
 * Moves daily decks out of Practice, for stats from before Daily had its own, and adds the grades
 * those didn't have. It works from the saved games, so a daily deck whose details are gone stays out.
 */
function separateDaily(old: AllStats): AllStats {
  const stats = { ...old }
  const firstTries = pastGames().filter(({ replay, quit }) => !replay && !quit)
  const practiced = RULESET_IDS.filter((id) => old[keyOf('practice', id)])

  const daily: AllStats = {}
  const playedDaily = new Map(firstTries.filter((game) => typeOf(game) === 'daily').map((game) => [dayOfDeck(game.deck)!, game]))
  for (const day of new Set([...daysPlayed(), ...playedDaily.keys()])) {
    const played = playedDaily.get(day)
    // A recorded result doesn't say its ruleset, so without the game it's only sure if there was just one.
    const rulesetId = played ? challengeAt(played.deck, 0)!.rulesetId : practiced.length === 1 ? practiced[0]! : undefined
    if (rulesetId === undefined) continue
    const deck = dailyDeck(day, rulesetId)
    const recorded = recordedResult(deck, 'practice')
    const details = played ?? recorded?.details
    if (!details || details.quit) continue
    const score = played?.score ?? recorded!.score
    const { ms, accuracy, marks } = details
    const percent = savedPercent({ deck, modeId: 'practice', score, marks })
    add(daily, keyOf('daily', rulesetId), { decks: 1, score, accuracy, ms, numbers: marks.length, percent })
  }
  Object.assign(stats, daily)

  for (const rulesetId of practiced) {
    const key = keyOf('practice', rulesetId)
    const practice = stats[key]!
    const games = firstTries
      .filter((game) => typeOf(game) === 'practice' && challengeAt(game.deck, 0)!.rulesetId === rulesetId)
      .map((game) => ({ ...game, numbers: game.marks.length, percent: savedPercent(game) }))
    const known = games.length > 0 ? bestOf(games) : undefined
    const moved = daily[keyOf('daily', rulesetId)]
    const decks = practice.decks - (moved?.decks ?? 0)
    if (decks <= 0) delete stats[key]
    else if (!moved || !known) stats[key] = { ...practice, decks, percent: known?.percent }
    else {
      // A best that a daily deck also reached may have come from it, so the saved Practice games decide.
      stats[key] = {
        decks,
        score: practice.score === moved.score ? known.score : practice.score,
        accuracy: practice.accuracy === moved.accuracy ? known.accuracy : practice.accuracy,
        ms: practice.ms === moved.ms ? known.ms : practice.ms,
        numbers: practice.numbers,
        percent: known.percent,
      }
    }
  }
  return stats
}

function isSaved(value: unknown): value is Saved {
  return (
    Array.isArray(value) && (value.length === 5 || value.length === 6) && value.every((part) => typeof part === 'number')
  )
}
