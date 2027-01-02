import { dailyScore, dayOf, daysPlayed, FIRST_DAILY, isDay, lastDays, type Day } from '../daily/daily'
import { challengeAt } from '../decks/deck'
import type { Mark } from '../game/game'
import { gradeFor, GRADES, savedPercent, type Grade } from '../game/grade'
import type { PastDuel, PastGame } from './history'
import { overviewOf, type Overview } from './overview'
import { DAYS_COUNTED, typeOf } from './plays'

/*
 * What the saved games say about how a player is getting on. Only first tries count: a replay's
 * numbers are known. Replays from before version 1.0.14 also had another order, which wasn't saved.
 */

export interface LengthStats {
  digits: number
  numbers: number
  /** The share solved without a mistake, in percent. */
  firstTime: number
}

export interface DayStats {
  day: Day
  /** Both are missing for a day without a solved number. */
  firstTime?: number
  msPerNumber?: number
}

/**
 * The top of graphs of daily scores. No daily deck can give more than 1746 points, and a fixed top
 * lets months be compared.
 */
export const DAILY_TOP = 1_800

const isFirstTry = ({ replay }: PastGame) => !replay

export interface MarkShare {
  mark: Mark
  count: number
  /** Whole percent. Together they're always 100. */
  percent: number
}

/** How many numbers in first tries were fast, slow and retried. */
export function markShares(games: readonly PastGame[]): { numbers: number; shares: MarkShare[] } {
  const marks = games.filter(isFirstTry).flatMap(({ marks }) => marks)
  const shares = (['fast', 'slow', 'retried'] as const).map((mark) => {
    const count = marks.filter((other) => other === mark).length
    const exact = marks.length === 0 ? 0 : (count / marks.length) * 100
    return { mark, count, percent: Math.floor(exact), rest: exact % 1 }
  })
  // What rounding down left over goes to those that lost the most.
  const missing = marks.length === 0 ? 0 : 100 - shares.reduce((sum, { percent }) => sum + percent, 0)
  for (const share of [...shares].sort((a, b) => b.rest - a.rest).slice(0, missing)) share.percent++
  return { numbers: marks.length, shares: shares.map(({ mark, count, percent }) => ({ mark, count, percent })) }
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

export interface GradeStats {
  /** The grade for the average share of a deck's highest score. */
  overall: Grade
  /** How many games have a grade. */
  games: number
  /** Every grade from the best to the worst, also those without a game. */
  grades: { grade: Grade; games: number; share: number }[]
}

/**
 * The grades of the saved games, or undefined without any. Like personal bests, they leave out
 * replays, hand-picked decks and games that were quit. Games with a clock have no grade.
 */
export function gradeStats(games: readonly PastGame[]): GradeStats | undefined {
  const percents = games
    .filter((game) => isFirstTry(game) && typeOf(game) !== 'picked')
    .flatMap((game) => savedPercent(game) ?? [])
  const overall = gradeFor(percents.length > 0 ? percents.reduce((sum, percent) => sum + percent, 0) / percents.length : undefined)
  if (!overall) return undefined
  const found = percents.map(gradeFor)
  return {
    overall,
    games: percents.length,
    grades: GRADES.map((grade) => {
      const games = found.filter((other) => other === grade).length
      return { grade, games, share: Math.round((games / percents.length) * 100) }
    }),
  }
}

/** How many duels were won and lost on each of the last 30 days. One that was quit was neither. */
export function recentDuels(duels: readonly PastDuel[], today: Day): { day: Day; won: number; lost: number }[] {
  const ended = duels.filter(({ quit }) => !quit).map(({ at, won }) => ({ day: dayOf(new Date(at)), won }))
  return lastDays(today, DAYS_COUNTED).map((day) => {
    const results = ended.filter((duel) => duel.day === day)
    const won = results.filter((duel) => duel.won).length
    return { day, won, lost: results.length - won }
  })
}

/** How accurate and how fast the first tries of the last 30 days were: each day, and all together. */
export function recentProgress(games: readonly PastGame[], today: Day): { days: DayStats[]; overall?: Overview } {
  const days = lastDays(today, DAYS_COUNTED)
  const byDay = new Map<Day, PastGame[]>(days.map((day) => [day, []]))
  for (const game of games.filter(isFirstTry)) byDay.get(dayOf(new Date(game.at)))?.push(game)
  return {
    days: days.map((day) => {
      const overview = overviewOf(byDay.get(day)!)
      return { day, firstTime: overview?.firstTime, msPerNumber: overview && overview.ms / overview.numbers }
    }),
    overall: overviewOf([...byDay.values()].flat()),
  }
}

/**
 * The recorded score of each of the last 30 daily decks, finished or quit. A deck played on a later
 * day counts for its own day.
 */
export function recentDailyScores(today: Day): { day: Day; score?: number }[] {
  return lastDays(today, DAYS_COUNTED).map((day) => ({ day, score: dailyScore(day) }))
}

/**
 * The most daily decks in a row with a score, and the share of all daily decks so far that have one,
 * in whole percent. A deck played on a later day counts for its own day. Today's only counts once
 * it's played, so a new day never lowers the share.
 */
export function dailyDays(today: Day): { longest: number; share: number } {
  const played = new Set(daysPlayed().filter((day) => isDay(day) && day >= FIRST_DAILY && day <= today))
  const dayBefore = (day: Day) => lastDays(day, 2)[0]!
  const runEndingOn = (last: Day) => {
    let length = 0
    for (let day = last; played.has(day); day = dayBefore(day)) length++
    return length
  }
  const following = new Set([...played].map(dayBefore))
  const ends = [...played].filter((day) => !following.has(day))
  let days = played.has(today) ? 1 : 0
  for (let day = dayBefore(today); day >= FIRST_DAILY; day = dayBefore(day)) days++
  return {
    longest: Math.max(0, ...ends.map(runEndingOn)),
    // Rounded down, so it's only 100% without a missed day.
    share: days === 0 ? 0 : Math.floor((played.size / days) * 100),
  }
}
