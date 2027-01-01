import { daysPlayed, isDay, lastDays, type Day } from '../daily/daily'
import { challengeAt, type Challenge } from '../decks/deck'
import type { PastGame } from './history'
import { overviewOf } from './overview'

/*
 * What the saved games say about how a player is getting on. Only first tries count: a replay's
 * numbers are known. Replays from before version 1.0.14 also had another order, which wasn't saved.
 */

export interface MissedNumber extends Challenge {
  /** How many first tries needed more than one answer for it. */
  times: number
}

export interface LengthStats {
  digits: number
  numbers: number
  /** The share solved without a mistake, in percent. */
  firstTime: number
}

export interface WeekStats {
  /** The week's Monday. */
  day: Day
  /** Both are missing for a week without a solved number. */
  firstTime?: number
  msPerNumber?: number
}

export const WEEKS_SHOWN = 12

const isFirstTry = ({ replay }: PastGame) => !replay

/**
 * The numbers that needed another try, most often first, then newest first. Takes the games
 * newest first. Generated numbers seldom repeat, so most were missed once.
 */
export function missedNumbers(games: readonly PastGame[], most: number): MissedNumber[] {
  const missed = new Map<string, MissedNumber>()
  for (const { deck, marks } of games.filter(isFirstTry)) {
    // From the end, because a game's last number is its newest.
    for (let i = marks.length - 1; i >= 0; i--) {
      const challenge = marks[i] === 'retried' ? challengeAt(deck, i) : undefined
      if (!challenge) continue
      const key = `${challenge.rulesetId}:${challenge.value}`
      missed.set(key, { ...challenge, times: (missed.get(key)?.times ?? 0) + 1 })
    }
  }
  // Sorting keeps the order of those missed equally often.
  return [...missed.values()].sort((a, b) => b.times - a.times).slice(0, most)
}

/** How well numbers of each length went, shortest first. */
export function statsByLength(games: readonly PastGame[]): LengthStats[] {
  const lengths = new Map<number, { numbers: number; right: number }>()
  for (const { deck, marks } of games.filter(isFirstTry)) {
    marks.forEach((mark, i) => {
      const challenge = challengeAt(deck, i)
      if (!challenge) return
      const digits = String(challenge.value).length
      const { numbers, right } = lengths.get(digits) ?? { numbers: 0, right: 0 }
      lengths.set(digits, { numbers: numbers + 1, right: right + (mark === 'retried' ? 0 : 1) })
    })
  }
  return [...lengths]
    .sort(([a], [b]) => a - b)
    .map(([digits, { numbers, right }]) => ({ digits, numbers, firstTime: Math.round((right / numbers) * 100) }))
}

/** The last weeks, from Monday to Sunday, ending with this one. */
export function recentWeeks(games: readonly PastGame[], today: Day): WeekStats[] {
  const firstTries = games.filter(isFirstTry)
  const sinceMonday = (new Date(`${today}T12:00`).getDay() + 6) % 7
  const mondays = lastDays(today, (WEEKS_SHOWN - 1) * 7 + sinceMonday + 1).filter((_, i) => i % 7 === 0)
  return mondays.map((day, i) => {
    const start = startOf(day)
    const next = mondays[i + 1]
    const end = next === undefined ? Infinity : startOf(next)
    const overview = overviewOf(firstTries.filter(({ at }) => at >= start && at < end))
    return { day, firstTime: overview?.firstTime, msPerNumber: overview && overview.ms / overview.numbers }
  })
}

/**
 * How many daily decks in a row have a score: up to now, and at most. Today's doesn't break the row
 * while it can still be played. A deck played on a later day counts for its own day.
 */
export function dailyRuns(today: Day): { current: number; longest: number } {
  const played = new Set(daysPlayed().filter((day) => isDay(day) && day <= today))
  const dayBefore = (day: Day) => lastDays(day, 2)[0]!
  const runEndingOn = (last: Day) => {
    let length = 0
    for (let day = last; played.has(day); day = dayBefore(day)) length++
    return length
  }
  const following = new Set([...played].map(dayBefore))
  const ends = [...played].filter((day) => !following.has(day))
  return {
    current: runEndingOn(played.has(today) ? today : dayBefore(today)),
    longest: Math.max(0, ...ends.map(runEndingOn)),
  }
}

function startOf(day: Day): number {
  return new Date(`${day}T00:00`).getTime()
}
