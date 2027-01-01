import { challengeAt, generateDeck } from '../src/decks/deck'
import type { Mark } from '../src/game/game'
import { MODES } from '../src/game/modes'
import {
  ANSWER_LIMIT_MS,
  breakMs,
  MIN_DUELISTS,
  type DuelSettings,
  type NumberAnswer,
  type NumberResult,
  type PublicDuel,
} from '../src/live/duel'
import type { ClientMessage } from '../src/live/protocol'
import type { RulesetId } from '../src/numbers/numberToWords'
import type { Lobby } from './lobby'
import { COUNTDOWN_MS, isOver as isRaceOver } from './race'

/*
 * The rules of a duel. Everyone answers each number once, and the fastest right answer wins the
 * point. A number ends when everyone has answered or its time is up. Then comes a break, in which
 * every browser reveals the answers one by one.
 *
 * What counts is how long each player took after the number reached them, not when their answer
 * arrived, so a slow connection is no disadvantage.
 */

export interface Duelist {
  id: string
  name: string
  points: number
  marks: readonly Mark[]
  /** Whether they have answered any number, right or wrong. */
  hasPlayed?: boolean
  quit?: boolean
}

interface Answer {
  id: string
  /** From seeing the number to answering. */
  ms: number
  isRight: boolean
}

/** The number everyone is answering. */
interface OpenNumber {
  value: number
  /** On the server's clock. */
  openedAt: number
  /** How long the number took to reach each player and their browser's reply to come back. */
  delays: Readonly<Record<string, number>>
  /** At most one for each player, in the order they arrived. */
  answers: readonly Answer[]
}

export interface Duel extends DuelSettings {
  number: number
  round: number
  duelists: readonly Duelist[]
  /** When the next number is shown, on the server's clock. */
  nextAt: number
  /** Missing between numbers. */
  open?: OpenNumber
  last?: NumberResult
  /** Numbers in a row that nobody answered. */
  unanswered: number
  /** Set once the last number has been played, before its reveal. From then on, quitting changes nothing. */
  isDecided?: boolean
  isOver: boolean
  winnerId?: string
}

/** The most delay a player is given. More would help someone who only pretends to have a slow connection. */
export const MAX_ALLOWANCE_MS = 500
/** A duel ends after this many numbers in a row without an answer, or one nobody plays would go on for hours. */
export const MAX_UNANSWERED = 5

/** Starts a duel for every connected player. Does nothing with too few of them, or during a game. */
export function startDuel(lobby: Lobby, now: number): Lobby {
  const { duelSettings, race, duel } = lobby
  const players = lobby.members.filter(({ role, awaySince }) => role === 'player' && awaySince === undefined)
  if (!duelSettings || players.length < MIN_DUELISTS) return lobby
  if ((race && !isRaceOver(race)) || (duel && !duel.isOver)) return lobby
  return {
    ...lobby,
    race: undefined,
    duel: {
      ...duelSettings,
      number: (duel?.number ?? race?.number ?? 0) + 1,
      round: 0,
      duelists: players.map(({ id, name }) => ({ id, name, points: 0, marks: [] })),
      nextAt: now + COUNTDOWN_MS,
      unanswered: 0,
      isOver: false,
    },
  }
}

/** A player's browser says that the number has arrived, which shows how slow their connection is. */
export function seenInDuel(
  lobby: Lobby,
  id: string,
  { number, round }: ClientMessage & { type: 'seen' },
  now: number,
): Lobby {
  const open = openNumber(lobby, id, number, round)
  // Only the first time counts. After a reload, the number is sent again.
  if (!open || open.delays[id] !== undefined) return lobby
  return withOpen(lobby, { ...open, delays: { ...open.delays, [id]: now - open.openedAt } })
}

export function answerInDuel(
  lobby: Lobby,
  id: string,
  { number, round, digits, ms: claimed }: ClientMessage & { type: 'guess' },
  now: number,
): Lobby {
  const open = openNumber(lobby, id, number, round)
  if (!open || open.answers.some((answer) => answer.id === id)) return lobby
  const elapsed = now - open.openedAt
  const allowance = Math.min(MAX_ALLOWANCE_MS, open.delays[id] ?? 0)
  // Nobody can claim to have been faster than their connection explains.
  const ms = Math.min(elapsed, Math.max(claimed, elapsed - allowance))
  if (ms > ANSWER_LIMIT_MS) return lobby
  const answer = { id, ms, isRight: digits === String(open.value) }
  const next = withOpen(lobby, { ...open, answers: [...open.answers, answer] })
  const { duel } = next
  if (!duel) return next
  // Kept, because a wrong answer and a missing one look the same later.
  const duelists = duel.duelists.map((duelist) => (duelist.id === id ? { ...duelist, hasPlayed: true } : duelist))
  return { ...next, duel: { ...duel, duelists } }
}

/** Takes one player out of the duel, or ends it for everyone without a winner. */
export function quitDuel(lobby: Lobby, id?: string): Lobby {
  const { duel } = lobby
  if (!duel || duel.isOver) return lobby
  if (id === undefined) return { ...lobby, duel: { ...duel, open: undefined, isOver: true } }
  if (duel.isDecided || !playing(duel).some((duelist) => duelist.id === id)) return lobby
  const duelists = duel.duelists.map((duelist) => (duelist.id === id ? { ...duelist, quit: true } : duelist))
  return { ...lobby, duel: { ...duel, duelists } }
}

/** Does whatever is due by now: ends a number, shows the next one, or ends the duel. */
export function advanceDuel(lobby: Lobby, now: number): Lobby {
  const here = new Set(lobby.members.map(({ id }) => id))
  const gone = lobby.duel?.duelists.filter(({ id, quit }) => !quit && !here.has(id)) ?? []
  const current = gone.reduce((next, { id }) => quitDuel(next, id), lobby)
  const { duel } = current
  if (!duel || duel.isOver) return current
  const left = playing(duel)
  // Everyone else gave up.
  if (!duel.isDecided && left.length < MIN_DUELISTS) {
    return { ...current, duel: { ...duel, open: undefined, isOver: true, winnerId: left[0]?.id } }
  }
  if (now < nextDuelChangeAt(current)) return current
  if (!duel.open) {
    if (duel.isDecided) return { ...current, duel: { ...duel, isOver: true } }
    const value = newNumber(duel.rulesetId, duel.round)
    return { ...current, duel: { ...duel, open: { value, openedAt: now, delays: {}, answers: [] } } }
  }
  return { ...current, duel: finishNumber(duel, duel.open, now) }
}

/** When advanceDuel next has something to do. */
export function nextDuelChangeAt(lobby: Lobby): number {
  const { duel, members } = lobby
  if (!duel || duel.isOver) return Infinity
  const { open, nextAt } = duel
  if (!open) return nextAt
  const answered = new Set(open.answers.map(({ id }) => id))
  const connected = new Set(members.filter(({ awaySince }) => awaySince === undefined).map(({ id }) => id))
  const left = playing(duel)
  // Someone who lost the connection doesn't hold up the others.
  const waitingFor = left.filter(({ id }) => connected.has(id) && !answered.has(id))
  if (waitingFor.length === 0 && left.some(({ id }) => answered.has(id))) return open.openedAt
  // An answer from any of these, given just in time, could still be on its way.
  const wait = Math.max(0, ...waitingFor.map(({ id }) => Math.min(MAX_ALLOWANCE_MS, open.delays[id] ?? MAX_ALLOWANCE_MS)))
  return open.openedAt + ANSWER_LIMIT_MS + wait
}

export function publicDuel(duel: Duel, now: number): PublicDuel {
  const { number, target, rulesetId, round, duelists, nextAt, open, last, isDecided, isOver, winnerId } = duel
  const answered = new Set(open?.answers.map(({ id }) => id))
  return {
    number,
    target,
    rulesetId,
    round,
    elapsed: isOver ? 0 : now - (open?.openedAt ?? nextAt),
    value: open?.value,
    last,
    standings: duelists.map((duelist) => ({ ...duelist, hasAnswered: answered.has(duelist.id) || undefined })),
    isDecided,
    isOver,
    winnerId,
  }
}

/** Whether players would see no difference, such as after a reply. */
export function looksSame(before: Duel | undefined, after: Duel): boolean {
  return before !== undefined && JSON.stringify(publicDuel(before, 0)) === JSON.stringify(publicDuel(after, 0))
}

/** Everyone still playing, the best first: right answers by time, then wrong ones, then missing ones. */
function judge(duel: Duel, { answers }: OpenNumber): NumberAnswer[] {
  const judged = playing(duel).map(({ id }) => ({ id, ...answers.find((answer) => answer.id === id) }))
  judged.sort(
    (a, b) => Number(b.isRight ?? false) - Number(a.isRight ?? false) || (a.ms ?? Infinity) - (b.ms ?? Infinity) || 0,
  )
  return judged.map(({ id, ms, isRight }, i) => ({ id, ms, mark: !isRight ? 'retried' : i === 0 ? 'fast' : 'slow' }))
}

function finishNumber(duel: Duel, open: OpenNumber, now: number): Duel {
  const answers = judge(duel, open)
  const duelists = duel.duelists.map((duelist) => {
    const mark = answers.find(({ id }) => id === duelist.id)?.mark
    if (!mark) return duelist
    return { ...duelist, points: duelist.points + (mark === 'fast' ? 1 : 0), marks: [...duelist.marks, mark] }
  })
  const winnerId = duelists.find(({ points }) => points >= duel.target)?.id
  const unanswered = answers.some(({ ms }) => ms !== undefined) ? 0 : duel.unanswered + 1
  const isDecided = winnerId !== undefined || unanswered >= MAX_UNANSWERED
  return {
    ...duel,
    duelists,
    round: duel.round + 1,
    nextAt: now + breakMs(answers.length, isDecided),
    open: undefined,
    last: { value: open.value, answers },
    unanswered,
    isDecided: isDecided || undefined,
    winnerId,
  }
}

/** Drops a duel saved before players had marks, which this version can't go on with. */
export function withoutOldDuel(lobby: Lobby): Lobby {
  const isOld = lobby.duel?.duelists.some(({ marks }) => (marks as unknown) === undefined)
  return isOld ? { ...lobby, duel: undefined } : lobby
}

/**
 * Numbers get longer during a duel, as in Practice. Each one comes from a new deck, because
 * someone could work out a deck's seed from its first numbers, and with it all the others.
 */
function newNumber(rulesetId: RulesetId, round: number): number {
  return challengeAt(generateDeck({ ...MODES.practice.settings, rulesetId }), round)!.value
}

function playing({ duelists }: Duel): readonly Duelist[] {
  return duelists.filter(({ quit }) => !quit)
}

/** The number a message is about, if that player may still answer it. */
function openNumber({ duel }: Lobby, id: string, number: number, round: number): OpenNumber | undefined {
  if (!duel || duel.isOver || duel.number !== number || duel.round !== round) return undefined
  return playing(duel).some((duelist) => duelist.id === id) ? duel.open : undefined
}

function withOpen(lobby: Lobby, open: OpenNumber): Lobby {
  return lobby.duel ? { ...lobby, duel: { ...lobby.duel, open } } : lobby
}
