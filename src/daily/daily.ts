import { generateDeck, type Deck, type DeckSettings, type GeneratedDeck } from '../decks/deck'
import type { RulesetId } from '../numbers/numberToWords'
import type { Text } from '../text/text'
import { readSetting, saveSetting } from '../settings/storage'

/** A calendar day in the player's own time zone, such as "2026-12-28". */
export type Day = string

/** The daily deck started then. */
export const FIRST_DAILY: Day = '2026-12-01'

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
 * shared daily deck is recognised too. Random decks never use a date as their seed.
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
  const parts = /^(20\d\d)(\d\d)(\d\d)$/.exec(String(deck.seed))
  if (!parts) return undefined
  const day = `${parts[1]}-${parts[2]}-${parts[3]}`
  return isDay(day) ? day : undefined
}

export function isDay(text: string): text is Day {
  // Impossible dates such as February 30 roll over to another day.
  return /^20\d\d-\d\d-\d\d$/.test(text) && dayOf(toDate(text)) === text
}

/** For example "December 28", with the year when it isn't today's. */
export function formatDay(t: Text, day: Day, today: Day): string {
  const year = day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric'
  return toDate(day).toLocaleDateString(t.locale, { month: 'long', day: 'numeric', year })
}

/** For example "28 Dec", or "Mon 28 Dec" with the weekday. */
export function shortDay(t: Text, day: Day, weekday = false): string {
  const name = weekday ? `${shortWeekday(t, day)} ` : ''
  return `${name}${t.shortDate(toDate(day).getDate(), shortMonth(t, day))}`
}

export function shortWeekday(t: Text, day: Day): string {
  return toDate(day).toLocaleDateString(t.locale, { weekday: 'short' })
}

export function shortMonth(t: Text, day: Day): string {
  return toDate(day).toLocaleDateString(t.locale, { month: 'short' })
}

/** How a day went, in words for a screen reader. */
export function dayState(t: Text, score: number | undefined, isToday: boolean): string {
  if (score !== undefined) return t.calendar.dayScore(score)
  return isToday ? t.calendar.dayNotPlayed : t.calendar.dayMissed
}

/** This many days, ending with today. */
export function lastDays(today: Day, count: number): Day[] {
  const end = toDate(today)
  return Array.from({ length: count }, (_, i) =>
    dayOf(new Date(end.getFullYear(), end.getMonth(), end.getDate() - count + 1 + i)),
  )
}

/** The first score of each day, saved on this device. */
export function dailyScore(day: Day): number | undefined {
  const score = readScores()[day]
  return typeof score === 'number' ? score : undefined
}

/** Every day with a score. */
export const daysPlayed = (): Day[] => Object.keys(readScores())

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
