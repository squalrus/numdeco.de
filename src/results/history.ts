import { deckId, parseDeckId, type DeckInMode } from '../decks/ids'
import { accuracy, type Game } from '../game/game'
import type { ModeId } from '../game/modes'
import { readSetting, saveSetting } from '../settings/storage'
import { areMarkLetters, lettersOf, marksFrom, type GameDetails } from './results'

/** A finished game, with everything needed to play its deck again. */
export interface PastGame extends DeckInMode, GameDetails {
  score: number
  /** Whether the deck already had a recorded score. */
  replay: boolean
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
  const games = [...readSaved(), saved].slice(-MAX_SAVED)
  saveSetting(HISTORY_KEY, JSON.stringify({ format: FORMAT, games }))
}

/** Every saved game, newest first. */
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
