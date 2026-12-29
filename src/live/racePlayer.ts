import { endIfTimeUp, quitGame, submitAnswer, type Game } from '../game/game'
import type { ClientMessage } from './protocol'
import { answerCount, progressOf, raceGame, type Progress } from './race'

type Send = (message: ClientMessage) => void

/**
 * This player's own game in a race. It judges answers at once, so a slow connection doesn't slow
 * the player down, and sends each one to the server. Answers that got lost are sent again.
 */
export class RacePlayer {
  game: Game
  /** Whether the game was already over when this page first heard of it, so it's already saved. */
  readonly wasOver: boolean
  /** How many answers were given before this page took part, such as before a reload. */
  readonly #before: number
  readonly #answers: { digits: string; at: number }[] = []

  constructor(
    readonly number: number,
    deckId: string,
    progress: Progress,
    readonly send: Send,
  ) {
    this.game = raceGame(deckId, progress)
    this.wasOver = progress.finishedAt !== undefined
    this.#before = answerCount(progress)
  }

  /** Times here are on the race's clock, in whole milliseconds, so the server gets the same score. */
  answer(digits: string, at: number): void {
    const before = answerCount(this.game)
    this.game = submitAnswer(this.game, digits, at)
    if (answerCount(this.game) === before) return
    this.#answers.push({ digits, at })
    this.#sendAnswer(this.#answers.length - 1)
  }

  quit(at: number): void {
    this.game = quitGame(this.game, at)
    if (this.game.quit) this.send({ type: 'quit' })
  }

  checkTime(at: number): void {
    this.game = endIfTimeUp(this.game, at)
  }

  /** The server ended this game, for example because the host stopped the race. */
  end(at: number, quit?: boolean): void {
    if (this.game.finishedAt === undefined) this.game = { ...this.game, finishedAt: at, quit }
  }

  /** After a reconnection: sends whatever the server hasn't seen. */
  catchUp(server: Progress): void {
    if (server.finishedAt !== undefined) {
      this.end(server.finishedAt, server.quit)
      return
    }
    for (let i = Math.max(0, answerCount(server) - this.#before); i < this.#answers.length; i++) this.#sendAnswer(i)
    if (this.game.quit) this.send({ type: 'quit' })
  }

  get progress(): Progress {
    return progressOf(this.game)
  }

  #sendAnswer(index: number): void {
    this.send({ type: 'answer', number: this.number, count: this.#before + index, ...this.#answers[index]! })
  }
}
