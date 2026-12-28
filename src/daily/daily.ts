import { generateDeck, type Deck, type DeckSettings, type GeneratedDeck } from '../decks/deck'
import type { RulesetId } from '../numbers/numberToWords'
import { readSetting, saveSetting } from '../settings/storage'

/** A calendar day in the player's own time zone, such as "2026-12-28". */
export type Day = string

/** Fixed apart from Practice's settings, because changing these would change every past daily deck. */
const SETTINGS: Omit<DeckSettings, 'rulesetId'> = { minDigits: 3, maxDigits: 7, growEvery: 2 }

const SCORES_KEY = 'dailyScores'

export function dayOf(date: Date): Day {
  const pad = (value: number, length: number) => String(value).padStart(length, '0')
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`
}

/** The deck everyone gets that day. The ruleset changes the wording, never the numbers. */
export function dailyDeck(day: Day, rulesetId: RulesetId): GeneratedDeck {
  return generateDeck({ ...SETTINGS, rulesetId }, Number(day.replaceAll('-', '')))
}

/**
 * The day a deck belongs to, or undefined if it isn't a daily deck. The seed is the date, so a
 * shared daily deck is recognised too. About 1 in 100,000 Practice decks match by accident, which
 * only mislabels that game.
 */
export function dayOfDeck(deck: Deck): Day | undefined {
  if (deck.kind !== 'generated') return undefined
  const { minDigits, maxDigits, growEvery } = SETTINGS
  if (
    deck.minDigits !== minDigits ||
    deck.maxDigits !== maxDigits ||
    deck.growEvery !== growEvery
  ) {
    return undefined
  }
  return dayOfSeed(deck.seed)
}

/** The day whose Practice deck has this seed, if any. */
export function dayOfSeed(seed: number): Day | undefined {
  const parts = /^(20\d\d)(\d\d)(\d\d)$/.exec(String(seed))
  if (!parts) return undefined
  const day = `${parts[1]}-${parts[2]}-${parts[3]}`
  // Impossible dates such as February 30 roll over to another day.
  return dayOf(toDate(day)) === day ? day : undefined
}

/** For example "December 28", with the year when it isn't today's. */
export function formatDay(day: Day, today: Day): string {
  const year = day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric'
  return toDate(day).toLocaleDateString('en', { month: 'long', day: 'numeric', year })
}

/** For example "28 Dec", or "Mon 28 Dec" with the weekday. */
export function shortDay(day: Day, weekday = false): string {
  const date = toDate(day)
  const month = date.toLocaleDateString('en', { month: 'short' })
  const name = weekday ? `${date.toLocaleDateString('en', { weekday: 'short' })} ` : ''
  return `${name}${date.getDate()} ${month}`
}

/** The first score of each day, saved on this device. */
export function dailyScore(day: Day): number | undefined {
  const score = readScores()[day]
  return typeof score === 'number' ? score : undefined
}

/** Saves a day's score. Only the first one counts, so later ones are ignored. */
export function saveDailyScore(day: Day, score: number): void {
  if (dailyScore(day) !== undefined) return
  saveSetting(SCORES_KEY, JSON.stringify({ ...readScores(), [day]: score }))
}

function readScores(): Record<Day, unknown> {
  try {
    const saved: unknown = JSON.parse(readSetting(SCORES_KEY) ?? '{}')
    return typeof saved === 'object' && saved !== null ? { ...saved } : {}
  } catch {
    return {}
  }
}

function toDate(day: Day): Date {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year!, month! - 1, date)
}
