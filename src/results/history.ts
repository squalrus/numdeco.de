import { deckId, parseDeckId, type DeckInMode } from '../decks/ids'
import { accuracy, type Game, type Mark } from '../game/game'
import type { ModeId } from '../game/modes'
import { isDuelSettings, type DuelSettings, type PublicDuel } from '../live/duel'
import { readSetting, saveSetting } from '../settings/storage'
import { areMarkLetters, lettersOf, marksFrom, type GameDetails } from './results'

/** A finished game, with everything needed to play its deck again. */
export interface PastGame extends DeckInMode, GameDetails {
  score: number
  /** Whether the deck already had a recorded score. */
  replay: boolean
}

/** A duel this player took part in. It has no deck, so it can't be played again. */
export interface PastDuel extends DuelSettings {
  at: number
  points: number
  /** The most points anyone else had. */
  best: number
  /** How many took part. The others' names aren't saved. */
  players: number
  won: boolean
  quit: boolean
  /** How each number went. Empty for a duel saved before these were kept. */
  marks: readonly Mark[]
}

const HISTORY_KEY = 'history'
/** Raise this when the saved shape changes. */
const FORMAT = 1
/** The same as the number of recorded results, so a deck in the history nearly always has one. */
export const MAX_SAVED = 200

type Saved = [
  id: string,
  at: number,
  score: number,
  ms: number,
  accuracy: number,
  marks: string,
  replay: 0 | 1,
  /** Only there for a game the player quit. */
  quit?: 1,
]

/** Kept among the other games. No deck's ID is this short. */
const DUEL = 'duel'

type SavedDuel = [
  kind: typeof DUEL,
  at: number,
  points: number,
  best: number,
  target: number,
  players: number,
  won: 0 | 1,
  quit: 0 | 1,
  rulesetId: string,
  /** Missing in duels saved before these were kept. */
  marks?: string,
]

/** Adds a finished game. Unlike a recorded result, every replay is kept too. */
export function addToHistory(game: Game, modeId: ModeId, replay: boolean): void {
  if (game.finishedAt === undefined) return
  const saved: Saved = [
    deckId(game.deck, modeId),
    Date.now(),
    game.score,
    Math.round(game.finishedAt - game.startedAt),
    accuracy(game),
    lettersOf(game.marks),
    replay ? 1 : 0,
  ]
  if (game.quit) saved.push(1)
  add(saved)
}

/** Adds a duel that has ended for this player: won, lost or quit. */
export function addDuelToHistory({ standings, winnerId, target, rulesetId }: PublicDuel, youId: string): void {
  const own = standings.find(({ id }) => id === youId)
  if (!own) return
  const saved: SavedDuel = [
    DUEL,
    Date.now(),
    own.points,
    Math.max(0, ...standings.filter(({ id }) => id !== youId).map(({ points }) => points)),
    target,
    standings.length,
    winnerId === youId ? 1 : 0,
    own.quit ? 1 : 0,
    rulesetId,
    lettersOf(own.marks),
  ]
  add(saved)
}

function add(saved: Saved | SavedDuel): void {
  const games = [...readSaved(), saved].slice(-MAX_SAVED)
  saveSetting(HISTORY_KEY, JSON.stringify({ format: FORMAT, games }))
}

/** Every saved game except duels, newest first. */
export function pastGames(): PastGame[] {
  return readSaved()
    .flatMap((saved) => {
      if (!isSaved(saved)) return []
      const [id, at, score, ms, accuracy, letters, replay, quit] = saved
      const game = parseDeckId(id)
      return game
        ? [
            {
              ...game,
              at,
              score,
              ms,
              accuracy,
              marks: marksFrom(letters),
              replay: replay === 1,
              quit: quit === 1,
            },
          ]
        : []
    })
    .reverse()
}

/** Every saved duel, newest first. */
export function pastDuels(): PastDuel[] {
  return readSaved()
    .filter(isSavedDuel)
    .map(([, at, points, best, target, players, won, quit, rulesetId, letters = '']) => ({
      at,
      points,
      best,
      target,
      players,
      won: won === 1,
      quit: quit === 1,
      rulesetId: rulesetId as PastDuel['rulesetId'],
      marks: marksFrom(letters),
    }))
    .reverse()
}

function readSaved(): unknown[] {
  try {
    const saved: unknown = JSON.parse(readSetting(HISTORY_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return []
    const { format, games } = saved as { format?: unknown; games?: unknown }
    return format === FORMAT && Array.isArray(games) ? games : []
  } catch {
    return []
  }
}

function isSaved(value: unknown): value is Saved {
  return (
    Array.isArray(value) &&
    (value.length === 7 || (value.length === 8 && value[7] === 1)) &&
    typeof value[0] === 'string' &&
    value.slice(1, 5).every((part) => typeof part === 'number') &&
    areMarkLetters(value[5]) &&
    (value[6] === 0 || value[6] === 1)
  )
}

function isSavedDuel(value: unknown): value is SavedDuel {
  return (
    Array.isArray(value) &&
    (value.length === 9 || (value.length === 10 && areMarkLetters(value[9]))) &&
    value[0] === DUEL &&
    value.slice(1, 8).every((part) => typeof part === 'number') &&
    isDuelSettings(value[4], value[8])
  )
}
