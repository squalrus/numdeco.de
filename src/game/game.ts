import { challengeAt, type Challenge, type Deck } from '../decks/deck'

/** One play-through of a deck. Times are in milliseconds, all from the same clock. */
export interface Game {
  deck: Deck
  rounds: number
  /** Rounds finished so far, which is also the position of the current challenge. */
  round: number
  score: number
  /** Numbers in a row answered right the first time. */
  streak: number
  wrongAnswers: number
  startedAt: number
  roundStartedAt: number
  /** Whether the current round already has a wrong answer. */
  missed: boolean
  finishedAt?: number
  lastAnswer?: { correct: boolean; points: number }
}

const POINTS_PER_DIGIT = 10
/** Answering slower than this earns no speed bonus. */
const BONUS_MS_PER_DIGIT = 2_000
const STREAK_STEP = 0.1
const MAX_STREAK_BONUS = 1

export function startGame(deck: Deck, rounds: number, now: number): Game {
  return {
    deck,
    rounds: deck.kind === 'picked' ? Math.min(rounds, deck.challenges.length) : rounds,
    round: 0,
    score: 0,
    streak: 0,
    wrongAnswers: 0,
    startedAt: now,
    roundStartedAt: now,
    missed: false,
  }
}

/** The challenge to answer now, or undefined once the game is over. */
export function currentChallenge(game: Game): Challenge | undefined {
  return game.finishedAt === undefined ? challengeAt(game.deck, game.round) : undefined
}

/** Judges an answer. A wrong one keeps the same challenge, so the player can try again. */
export function submitAnswer(game: Game, digits: string, now: number): Game {
  const challenge = currentChallenge(game)
  if (!challenge) return game

  if (digits !== String(challenge.value)) {
    return {
      ...game,
      streak: 0,
      missed: true,
      wrongAnswers: game.wrongAnswers + 1,
      lastAnswer: { correct: false, points: 0 },
    }
  }

  const points = pointsFor(digits.length, now - game.roundStartedAt, game.streak, game.missed)
  const round = game.round + 1
  return {
    ...game,
    round,
    score: game.score + points,
    streak: game.missed ? 0 : game.streak + 1,
    roundStartedAt: now,
    missed: false,
    finishedAt: round === game.rounds ? now : undefined,
    lastAnswer: { correct: true, points },
  }
}

/**
 * 10 points per digit, up to doubled for speed, then 10% more for each number
 * in the streak so far, up to doubled again. A wrong answer loses both bonuses.
 */
export function pointsFor(digits: number, ms: number, streak: number, missed: boolean): number {
  const base = digits * POINTS_PER_DIGIT
  if (missed) return base
  const speed = Math.min(1, Math.max(0, 1 - ms / (digits * BONUS_MS_PER_DIGIT)))
  return Math.round(base * (1 + speed) * (1 + Math.min(MAX_STREAK_BONUS, streak * STREAK_STEP)))
}

/** The share of submitted answers that were right, as a whole percentage. */
export function accuracy(game: Game): number {
  const answers = game.round + game.wrongAnswers
  return answers === 0 ? 0 : Math.round((game.round / answers) * 100)
}
