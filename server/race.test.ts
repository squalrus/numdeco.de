import { expect, test } from 'vitest'
import { challengeAt } from '../src/decks/deck'
import { ranked, raceGame, type Standing } from '../src/live/race'
import { createLobby, join, markAway, removeMember, type Lobby } from './lobby'
import {
  advanceRace,
  answerInRace,
  COUNTDOWN_MS,
  GRACE_MS,
  isOver,
  MAX_DELAY_MS,
  nextRaceChangeAt,
  quitRace,
  startRace,
} from './race'
import { generateDeck } from '../src/decks/deck'
import { deckId } from '../src/decks/ids'
import { MODES, type ModeId } from '../src/game/modes'

const NOW = 1_000_000
const START = NOW + COUNTDOWN_MS

function raceOf(modeId: ModeId): Lobby {
  const created = createLobby('k7pq', { name: 'Host', role: 'player' }, NOW)
  let lobby = created
  for (const [name, key, role] of [
    ['Host', created.members[0]!.key, 'player'],
    ['Anna', undefined, 'player'],
    ['TV', undefined, 'spectator'],
  ] as const) {
    const joined = join(lobby, { name, role }, key)
    if (joined !== 'full') lobby = joined.lobby
  }
  const deck = generateDeck({ ...MODES[modeId].settings, rulesetId: 'german' }, 7)
  return startRace({ ...lobby, deckId: deckId(deck, modeId) }, NOW)
}

const racer = (lobby: Lobby, name: string) => lobby.race!.racers.find((one) => one.name === name)!

/** Gives the next answer, right unless told otherwise, at a time on the race's clock. */
function answer(lobby: Lobby, name: string, at: number, { digits = '', delay = 50, count = -1 } = {}): Lobby {
  const { id, progress } = racer(lobby, name)
  const right = String(challengeAt(raceGame(lobby.race!.deckId).deck, progress.round)!.value)
  const message = {
    type: 'answer' as const,
    number: 1,
    count: count === -1 ? progress.round + progress.wrongAnswers : count,
    digits: digits || right,
    at,
  }
  return answerInRace(lobby, id, message, START + at + delay)
}

test('starts with every connected player, and not twice', () => {
  const lobby = raceOf('practice')
  expect(lobby.race!.racers.map(({ name }) => name)).toEqual(['Host', 'Anna'])
  expect(startRace(lobby, NOW + 1)).toBe(lobby)
  const without = { ...lobby, race: undefined }
  expect(startRace({ ...without, deckId: undefined }, NOW).race).toBeUndefined()
  const away = without.members.reduce((next, { id }) => markAway(next, id, NOW), without as Lobby)
  expect(startRace(away, NOW).race).toBeUndefined()
})

test('judges answers by the time they were given, not by when they arrived', () => {
  const lobby = raceOf('practice')
  const quick = answer(lobby, 'Anna', 1_000, { delay: 0 })
  expect(racer(answer(lobby, 'Anna', 1_000, { delay: 3_000 }), 'Anna')).toEqual(racer(quick, 'Anna'))
  expect(racer(quick, 'Anna').progress).toMatchObject({ round: 1, marks: ['fast'] })
  expect(racer(quick, 'Host').progress.round).toBe(0)
})

test('nobody can claim an impossible time', () => {
  const lobby = raceOf('practice')
  // From the future, before the start, or far too long ago.
  expect(racer(answer(lobby, 'Anna', 9_000, { delay: -5_000 }), 'Anna').progress.roundStartedAt).toBe(4_000)
  expect(answer(lobby, 'Anna', -1_000, { delay: 0 })).toBe(lobby)
  const late = answer(lobby, 'Anna', 0, { delay: MAX_DELAY_MS + 5_000 })
  expect(racer(late, 'Anna').progress.roundStartedAt).toBe(5_000)
})

test('ignores answers that come twice or too early in the order', () => {
  const lobby = answer(raceOf('practice'), 'Anna', 1_000)
  expect(answer(lobby, 'Anna', 2_000, { count: 0 })).toBe(lobby)
  expect(answer(lobby, 'Anna', 2_000, { count: 2 })).toBe(lobby)
})

test('is over once everyone has finished, quit or left', () => {
  let lobby = raceOf('practice')
  for (let i = 1; i <= 10; i++) lobby = answer(lobby, 'Anna', i * 1_000)
  expect(racer(lobby, 'Anna').progress).toMatchObject({ round: 10, finishedAt: 10_000 })
  expect(isOver(lobby.race!)).toBe(false)
  expect(isOver(quitRace(lobby, START + 11_000, racer(lobby, 'Host').id).race!)).toBe(true)
  const left = removeMember(lobby, racer(lobby, 'Host').id)!
  const advanced = advanceRace(left, START + 11_000)
  expect(racer(advanced, 'Host').progress).toMatchObject({ quit: true, finishedAt: 11_000 })
  expect(isOver(advanced.race!)).toBe(true)
  expect(startRace(advanced, START + 12_000).race!.number).toBe(2)
})

test('ends a timed race for everyone, a moment after time runs out', () => {
  const lobby = raceOf('timeAttack')
  const end = START + 90_000 + GRACE_MS
  expect(nextRaceChangeAt(lobby.race)).toBe(end)
  expect(advanceRace(lobby, end - 1)).toBe(lobby)
  // An answer given just in time still counts.
  expect(racer(answer(lobby, 'Anna', 89_999, { delay: 1_500 }), 'Anna').progress.round).toBe(1)
  const over = advanceRace(lobby, end)
  expect(isOver(over.race!)).toBe(true)
  expect(racer(over, 'Anna').progress).toMatchObject({ finishedAt: 90_000 })
  expect(nextRaceChangeAt(over.race)).toBe(Infinity)
})

test('in Endless, everyone has their own time', () => {
  const lobby = answer(raceOf('endless'), 'Anna', 1_000)
  const over = advanceRace(lobby, START + 30_000 + GRACE_MS)
  expect(racer(over, 'Host').progress.finishedAt).toBe(30_000)
  expect(racer(over, 'Anna').progress.finishedAt).toBeUndefined()
  expect(nextRaceChangeAt(over.race)).toBeGreaterThan(START + 30_000 + GRACE_MS)
})

test('ranks by score, then by who finished first, with those who quit last', () => {
  const one = (name: string, score: number, more: Partial<Standing> = {}): Standing => ({ id: name, name, score, marks: [], ...more })
  const list = ranked([
    one('quit', 900, { quit: true, finishedAt: 5 }),
    one('slow', 300, { finishedAt: 20 }),
    one('quick', 300, { finishedAt: 10 }),
    one('level', 100),
    one('also level', 100),
    one('best', 500),
  ])
  expect(list.map(({ name, rank }) => `${rank} ${name}`)).toEqual([
    '1 best', '2 quick', '3 slow', '4 level', '4 also level', '6 quit',
  ])
})
