import { endIfTimeUp, quitGame, submitAnswer, deadlineOf, type Game } from '../src/game/game'
import {
  answerCount,
  progressOf,
  raceGame,
  type Progress,
  type PublicRace,
  type Standing,
} from '../src/live/race'
import type { ClientMessage } from '../src/live/protocol'
import type { Lobby } from './lobby'

/*
 * The rules of a race. Each browser judges its own answers at once, and the server judges them again
 * with the same code, so nobody can make up a score.
 */

export interface Racer {
  id: string
  name: string
  progress: Progress
}

export interface Race {
  number: number
  deckId: string
  /** On the server's clock. */
  startsAt: number
  racers: readonly Racer[]
}

/** From the host's press to the first number. */
export const COUNTDOWN_MS = 4_000
/** How long an answer given in time may take to arrive. */
export const GRACE_MS = 2_000
/** An answer can be this old, for example after a lost connection. Older ones count as given later. */
export const MAX_DELAY_MS = 15_000

/** Starts a race for every connected player. Does nothing without a deck or players, or during a game. */
export function startRace(lobby: Lobby, now: number): Lobby {
  const { deckId, race, duel } = lobby
  const players = lobby.members.filter(({ role, awaySince }) => role === 'player' && awaySince === undefined)
  if (deckId === undefined || players.length === 0 || (race && !isOver(race)) || (duel && !duel.isOver)) return lobby
  const progress = progressOf(raceGame(deckId))
  return {
    ...lobby,
    duel: undefined,
    race: {
      number: (race?.number ?? duel?.number ?? 0) + 1,
      deckId,
      startsAt: now + COUNTDOWN_MS,
      racers: players.map(({ id, name }) => ({ id, name, progress })),
    },
  }
}

export function answerInRace(
  lobby: Lobby,
  id: string,
  { number, count, digits, at }: ClientMessage & { type: 'answer' },
  now: number,
): Lobby {
  const { race } = lobby
  const progress = race?.racers.find((racer) => racer.id === id)?.progress
  // After a reconnection, answers can arrive twice, or before one that got lost and is sent again.
  if (!race || !progress || race.number !== number || answerCount(progress) !== count) return lobby
  const elapsed = now - race.startsAt
  if (elapsed < 0) return lobby
  const givenAt = Math.min(elapsed, Math.max(at, elapsed - MAX_DELAY_MS, progress.roundStartedAt))
  return changeGames(lobby, (game, racer) => (racer.id === id ? submitAnswer(game, digits, givenAt) : game))
}

/** Stops one racer early, or everyone still playing. */
export function quitRace(lobby: Lobby, now: number, id?: string): Lobby {
  if (!lobby.race) return lobby
  const elapsed = Math.max(0, now - lobby.race.startsAt)
  return changeGames(lobby, (game, racer) =>
    id === undefined || racer.id === id ? quitGame(game, elapsed) : game,
  )
}

/** Ends the games whose time is up or whose player is gone. */
export function advanceRace(lobby: Lobby, now: number): Lobby {
  if (!lobby.race || isOver(lobby.race)) return lobby
  const elapsed = Math.max(0, now - lobby.race.startsAt)
  const here = new Set(lobby.members.map(({ id }) => id))
  return changeGames(lobby, (game, racer) =>
    here.has(racer.id) ? endIfTimeUp(game, elapsed - GRACE_MS) : quitGame(game, elapsed),
  )
}

/** When advanceRace next has something to do. */
export function nextRaceChangeAt(race: Race | undefined): number {
  if (!race) return Infinity
  const deadlines = race.racers
    .filter(({ progress }) => progress.finishedAt === undefined)
    // Every game starts at 0 on the race's clock.
    .map(({ progress }) => deadlineOf({ ...progress, startedAt: 0 } as Game) ?? Infinity)
  return race.startsAt + Math.min(...deadlines) + GRACE_MS
}

export function isOver({ racers }: Race): boolean {
  return racers.every(({ progress }) => progress.finishedAt !== undefined)
}

export function publicRace(race: Race, now: number): PublicRace {
  const { number, deckId, startsAt, racers } = race
  return { number, deckId, elapsed: now - startsAt, standings: racers.map(standingOf), isOver: isOver(race) }
}

export function standingOf({ id, name, progress: { score, marks, finishedAt, quit } }: Racer): Standing {
  return { id, name, score, marks, finishedAt, quit }
}

function changeGames(lobby: Lobby, change: (game: Game, racer: Racer) => Game): Lobby {
  const { race } = lobby
  if (!race) return lobby
  let hasChanged = false
  const racers = race.racers.map((racer) => {
    if (racer.progress.finishedAt !== undefined) return racer
    const game = raceGame(race.deckId, racer.progress)
    const next = change(game, racer)
    if (next === game) return racer
    hasChanged = true
    return { ...racer, progress: progressOf(next) }
  })
  return hasChanged ? { ...lobby, race: { ...race, racers } } : lobby
}
