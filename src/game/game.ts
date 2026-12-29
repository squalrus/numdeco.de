import { challengeAt, type Challenge, type Deck } from '../decks/deck'
import { replayPosition } from '../decks/replay'

/**
 * How a number went: right the first time while the speed bonus lasted ('fast') or after it
 * ran out ('slow'), or only after a wrong answer ('retried').
 */
export type Mark = 'fast' | 'slow' | 'retried'

/** One play-through of a deck. Times are in milliseconds, all from the same clock. */
export interface Game {
  deck: Deck
  /** Set for a replay, whose numbers come in another order: see replayPosition. */
  shuffle?: number
  /** Infinity when only the clock ends the game. */
  rounds: number
  /** Answers can change it: see timeChanges. */
  timeLimit?: number
  timeChanges?: TimeChanges
  /** Rounds finished so far, which is also the position of the current challenge. */
  round: number
  score: number
  /** Numbers in a row answered right the first time. */
  streak: number
  wrongAnswers: number
  /** One for each finished round. */
  marks: readonly Mark[]
  startedAt: number
  roundStartedAt: number
  /** Whether the current round already has a wrong answer. */
  missed: boolean
  finishedAt?: number
  /** Whether the player stopped before the end. */
  quit?: boolean
  /** timeChange is what the answer did to the time limit, if anything. */
  lastAnswer?: { correct: boolean; points: number; timeChange?: number }
}

/** What answers do to the time limit, in milliseconds. */
export interface TimeChanges {
  /** Added for each digit of a right answer. */
  perDigit: number
  /** Below zero, because a wrong answer takes time away. */
  wrong: number
}

export interface GameLimits {
  rounds?: number
  timeLimit?: number
  timeChanges?: TimeChanges
}

const POINTS_PER_DIGIT = 10
/** Answering slower than this earns no speed bonus. */
const BONUS_MS_PER_DIGIT = 2_000
const STREAK_STEP = 0.1
const MAX_STREAK_BONUS = 1

export function startGame(
  deck: Deck,
  { rounds = Infinity, timeLimit, timeChanges }: GameLimits,
  now: number,
  shuffle?: number,
): Game {
  return {
    deck,
    shuffle,
    // A hand-picked deck is played to its end, however long it is.
    rounds: deck.kind === 'picked' ? deck.challenges.length : rounds,
    timeLimit,
    timeChanges,
    round: 0,
    score: 0,
    streak: 0,
    wrongAnswers: 0,
    marks: [],
    startedAt: now,
    roundStartedAt: now,
    missed: false,
  }
}

/** The challenge to answer now, or undefined once the game is over. */
export function currentChallenge(game: Game): Challenge | undefined {
  return game.finishedAt === undefined ? challengeInRound(game, game.round) : undefined
}

/** The challenges answered so far, in the order they were played. */
export function playedChallenges(game: Game): Challenge[] {
  return Array.from({ length: game.round }, (_, round) => challengeInRound(game, round)!)
}

function challengeInRound({ deck, shuffle }: Game, round: number): Challenge | undefined {
  return challengeAt(deck, shuffle === undefined ? round : replayPosition(deck, round, shuffle))
}

/** When time runs out, or undefined without a time limit. */
export function deadlineOf(game: Game): number | undefined {
  return game.timeLimit === undefined ? undefined : game.startedAt + game.timeLimit
}

/** Finishes the game if its time has run out. */
export function endIfTimeUp(game: Game, now: number): Game {
  const deadline = deadlineOf(game)
  if (game.finishedAt !== undefined || deadline === undefined || now < deadline) return game
  return { ...game, finishedAt: deadline }
}

/** Stops a game early. One whose time has already run out ends as usual. */
export function quitGame(current: Game, now: number): Game {
  const game = endIfTimeUp(current, now)
  return game.finishedAt === undefined ? { ...game, finishedAt: now, quit: true } : game
}

/** Judges an answer. A wrong one keeps the same challenge, so the player can try again. */
export function submitAnswer(current: Game, digits: string, now: number): Game {
  // An answer after the deadline doesn't count, even if the clock hasn't ticked yet.
  const game = endIfTimeUp(current, now)
  const challenge = currentChallenge(game)
  if (!challenge) return game

  if (digits !== String(challenge.value)) {
    const timeChange = game.timeChanges?.wrong
    const next: Game = {
      ...game,
      timeLimit: changed(game.timeLimit, timeChange),
      streak: 0,
      missed: true,
      wrongAnswers: game.wrongAnswers + 1,
      lastAnswer: { correct: false, points: 0, timeChange },
    }
    // Losing time can end the game at once. It ends now, not at a deadline that is in the past.
    const deadline = deadlineOf(next)
    return deadline !== undefined && deadline <= now ? { ...next, finishedAt: now } : next
  }

  const ms = now - game.roundStartedAt
  const points = pointsFor(digits.length, ms, game.streak, game.missed)
  const mark = game.missed ? 'retried' : ms < speedBonusMs(digits.length) ? 'fast' : 'slow'
  const timeChange = game.timeChanges && game.timeChanges.perDigit * digits.length
  const round = game.round + 1
  return {
    ...game,
    timeLimit: changed(game.timeLimit, timeChange),
    round,
    score: game.score + points,
    marks: [...game.marks, mark],
    streak: game.missed ? 0 : game.streak + 1,
    roundStartedAt: now,
    missed: false,
    finishedAt: round === game.rounds ? now : undefined,
    lastAnswer: { correct: true, points, timeChange },
  }
}

function changed(timeLimit: number | undefined, change = 0): number | undefined {
  return timeLimit === undefined ? undefined : timeLimit + change
}

/**
 * 10 points per digit, up to doubled for speed, then 10% more for each number
 * in the streak so far, up to doubled again. A wrong answer loses both bonuses.
 */
export function pointsFor(digits: number, ms: number, streak: number, missed: boolean): number {
  const base = digits * POINTS_PER_DIGIT
  if (missed) return base
  const speed = Math.min(1, Math.max(0, 1 - ms / speedBonusMs(digits)))
  return Math.round(base * (1 + speed) * streakMultiplier(streak))
}

/** How long the speed bonus lasts for a number of this length. */
export function speedBonusMs(digits: number): number {
  return digits * BONUS_MS_PER_DIGIT
}

/** What the points are multiplied by for a streak, from 1 to 2. */
export function streakMultiplier(streak: number): number {
  return 1 + Math.min(MAX_STREAK_BONUS, streak * STREAK_STEP)
}

/** The share of submitted answers that were right, as a whole percentage. */
export function accuracy(game: Game): number {
  const answers = game.round + game.wrongAnswers
  return answers === 0 ? 0 : Math.round((game.round / answers) * 100)
}
