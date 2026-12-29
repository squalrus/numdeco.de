import { challengeAt, generateDeck } from '../src/decks/deck'
import { MODES } from '../src/game/modes'
import { answerLimitMs, MIN_DUELISTS, type DuelSettings, type NumberResult, type PublicDuel } from '../src/live/duel'
import type { ClientMessage } from '../src/live/protocol'
import type { RulesetId } from '../src/numbers/numberToWords'
import type { Lobby } from './lobby'
import { COUNTDOWN_MS, isOver as isRaceOver } from './race'

/*
 * The rules of a duel. The first right answer wins the point. A wrong one puts that player out for
 * the number, and the last one left gets the point.
 *
 * What counts is how long each player took after the number reached them, not when their answer
 * arrived, so a slow connection is no disadvantage. That means waiting a moment before deciding, in
 * case a faster answer is still on its way.
 */

export interface Duelist {
  id: string
  name: string
  points: number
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
  /** Numbers in a row that nobody got. */
  unsolved: number
  isOver: boolean
  winnerId?: string
}

/** Long enough to see who won the point. */
export const BREAK_MS = 3_500
/** The most delay a player is given. More would help someone who only pretends to have a slow connection. */
export const MAX_ALLOWANCE_MS = 500
/** A duel ends after this many numbers in a row without a point, or one nobody plays would go on for hours. */
export const MAX_UNSOLVED = 5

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
      duelists: players.map(({ id, name }) => ({ id, name, points: 0 })),
      nextAt: now + COUNTDOWN_MS,
      unsolved: 0,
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
  if (ms > answerLimitMs(open.value)) return lobby
  const answer = { id, ms, isRight: digits === String(open.value) }
  return withOpen(lobby, { ...open, answers: [...open.answers, answer] })
}

/** Takes one player out of the duel, or ends it for everyone without a winner. */
export function quitDuel(lobby: Lobby, id?: string): Lobby {
  const { duel } = lobby
  if (!duel || duel.isOver) return lobby
  if (id === undefined) return { ...lobby, duel: { ...duel, open: undefined, isOver: true } }
  if (!playing(duel).some((duelist) => duelist.id === id)) return lobby
  const duelists = duel.duelists.map((duelist) => (duelist.id === id ? { ...duelist, quit: true } : duelist))
  return { ...lobby, duel: { ...duel, duelists } }
}

/** Does whatever is due by now: gives a point, shows the next number, or ends the duel. */
export function advanceDuel(lobby: Lobby, now: number): Lobby {
  const here = new Set(lobby.members.map(({ id }) => id))
  const gone = lobby.duel?.duelists.filter(({ id, quit }) => !quit && !here.has(id)) ?? []
  const current = gone.reduce((next, { id }) => quitDuel(next, id), lobby)
  const { duel } = current
  if (!duel || duel.isOver) return current
  const left = playing(duel)
  // Everyone else gave up.
  if (left.length < MIN_DUELISTS) {
    return { ...current, duel: { ...duel, open: undefined, isOver: true, winnerId: left[0]?.id } }
  }
  if (now < nextDuelChangeAt(current)) return current
  if (!duel.open) {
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
  // An answer from any of these could still be on its way.
  const waitingFor = playing(duel).filter(({ id }) => connected.has(id) && !answered.has(id))
  const wait = Math.max(0, ...waitingFor.map(({ id }) => Math.min(MAX_ALLOWANCE_MS, open.delays[id] ?? MAX_ALLOWANCE_MS)))
  return open.openedAt + (decide(duel, open)?.at ?? answerLimitMs(open.value)) + wait
}

export function publicDuel(duel: Duel, now: number): PublicDuel {
  const { number, target, rulesetId, round, duelists, nextAt, open, last, isOver, winnerId } = duel
  const out = new Set(open?.answers.filter(({ isRight }) => !isRight).map(({ id }) => id))
  return {
    number,
    target,
    rulesetId,
    round,
    elapsed: isOver ? 0 : now - (open?.openedAt ?? nextAt),
    value: open?.value,
    last,
    standings: duelists.map(({ id, name, points, quit }) => ({ id, name, points, quit, isOut: out.has(id) || undefined })),
    isOver,
    winnerId,
  }
}

/** Whether players would see no difference. Replies and right answers stay secret until the point is given. */
export function looksSame(before: Duel | undefined, after: Duel): boolean {
  return before !== undefined && JSON.stringify(publicDuel(before, 0)) === JSON.stringify(publicDuel(after, 0))
}

/** Who gets the point from the answers so far, and when that was clear. */
function decide(duel: Duel, { answers }: OpenNumber): { winnerId: string; at: number; ms?: number } | undefined {
  let left = playing(duel).map(({ id }) => id)
  for (const { id, ms, isRight } of [...answers].sort((a, b) => a.ms - b.ms)) {
    if (!left.includes(id)) continue
    if (isRight) return { winnerId: id, at: ms, ms }
    left = left.filter((other) => other !== id)
    if (left.length === 1) return { winnerId: left[0]!, at: ms }
  }
  return undefined
}

function finishNumber(duel: Duel, open: OpenNumber, now: number): Duel {
  const decision = decide(duel, open)
  const duelists = duel.duelists.map((duelist) =>
    duelist.id === decision?.winnerId ? { ...duelist, points: duelist.points + 1 } : duelist,
  )
  const winnerId = duelists.find(({ points }) => points >= duel.target)?.id
  const unsolved = decision ? 0 : duel.unsolved + 1
  return {
    ...duel,
    duelists,
    round: duel.round + 1,
    nextAt: now + BREAK_MS,
    open: undefined,
    last: { value: open.value, winnerId: decision?.winnerId, ms: decision?.ms },
    unsolved,
    isOver: winnerId !== undefined || unsolved >= MAX_UNSOLVED,
    winnerId,
  }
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
