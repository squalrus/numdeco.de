import { expect, test } from 'vitest'
import { answerLimitMs, rankedDuelists } from '../src/live/duel'
import {
  advanceDuel,
  answerInDuel,
  BREAK_MS,
  looksSame,
  MAX_ALLOWANCE_MS,
  MAX_UNSOLVED,
  nextDuelChangeAt,
  publicDuel,
  quitDuel,
  seenInDuel,
  startDuel,
} from './duel'
import { createLobby, join, markAway, removeMember, type Lobby } from './lobby'
import { COUNTDOWN_MS, startRace } from './race'

const NOW = 1_000_000
const OPEN = NOW + COUNTDOWN_MS

function lobbyOf(...names: string[]): Lobby {
  const created = createLobby('k7pq', { name: 'Host', role: 'player' }, NOW)
  let lobby: Lobby = { ...created, duelSettings: { target: 3, rulesetId: 'german' } }
  for (const [name, key] of [['Host', created.members[0]!.key], ...names.map((name) => [name])] as [string, string?][]) {
    const joined = join(lobby, { name, role: 'player' }, key)
    if (joined !== 'full') lobby = joined.lobby
  }
  return lobby
}

/** A duel that shows its first number at OPEN. */
const duelOf = (...names: string[]) => advanceDuel(startDuel(lobbyOf(...names), NOW), OPEN)
const idOf = (lobby: Lobby, name: string) => lobby.duel!.duelists.find((duelist) => duelist.name === name)!.id
const pointsOf = (lobby: Lobby) => lobby.duel!.duelists.map(({ points }) => points)
const winnerOfLast = (lobby: Lobby) => lobby.duel!.duelists.find(({ id }) => id === lobby.duel!.last?.winnerId)?.name

/** Says that the number arrived, with this much delay there and back. */
const seen = (lobby: Lobby, name: string, delay: number) =>
  seenInDuel(lobby, idOf(lobby, name), { type: 'seen', number: 1, round: lobby.duel!.round }, lobby.duel!.open!.openedAt + delay)

/** Answers after ms, as the player saw it. The answer arrives after the delay on top. */
function answer(lobby: Lobby, name: string, ms: number, { isRight = true, delay = 0, round = lobby.duel!.round } = {}): Lobby {
  const { value, openedAt } = lobby.duel!.open!
  const digits = isRight ? String(value) : '0'
  const now = openedAt + ms + delay
  return advanceDuel(answerInDuel(lobby, idOf(lobby, name), { type: 'guess', number: 1, round, digits, ms }, now), now)
}
/** Lets time pass until something happens. */
const next = (lobby: Lobby) => advanceDuel(lobby, nextDuelChangeAt(lobby))

test('needs two connected players, and no other game', () => {
  const alone = lobbyOf()
  expect(startDuel(alone, NOW)).toBe(alone)
  const lobby = lobbyOf('Anna')
  const away = markAway(lobby, lobby.members[1]!.id, NOW)
  expect(startDuel(away, NOW)).toBe(away)
  const started = startDuel(lobby, NOW)
  expect(startDuel(started, NOW)).toBe(started)
  expect(startRace({ ...started, deckId: 'wrb1-w7v9' }, NOW).race).toBeUndefined()
  const race = startRace({ ...quitDuel(started), deckId: 'wrb1-w7v9' }, NOW)
  expect(race).toMatchObject({ duel: undefined, race: { number: 2 } })
  expect(startDuel(race, NOW)).toBe(race)
})

test('nobody gets a number before its round starts', () => {
  const started = startDuel(lobbyOf('Anna'), NOW)
  expect(advanceDuel(started, OPEN - 1)).toBe(started)
  expect(publicDuel(started.duel!, NOW)).toMatchObject({ elapsed: -COUNTDOWN_MS, value: undefined })
  const open = advanceDuel(started, OPEN)
  expect(publicDuel(open.duel!, OPEN + 5)).toMatchObject({ elapsed: 5, value: open.duel!.open!.value })
})

test('the first right answer gets the point, then comes a break and the next number', () => {
  let lobby = seen(seen(duelOf('Anna'), 'Host', 0), 'Anna', 0)
  lobby = answer(lobby, 'Anna', 2_000)
  expect(pointsOf(lobby)).toEqual([0, 1])
  expect(lobby.duel!.last).toMatchObject({ winnerId: idOf(lobby, 'Anna'), ms: 2_000 })
  expect(lobby.duel!.open).toBeUndefined()
  expect(nextDuelChangeAt(lobby)).toBe(OPEN + 2_000 + BREAK_MS)
  expect(next(lobby).duel!.open).toBeDefined()
})

test('a faster answer on a slow connection still wins, but only while it can be on its way', () => {
  const start = seen(seen(duelOf('Anna'), 'Host', 300), 'Anna', 20)
  // Anna's answer arrives first, so the server waits for Host's.
  const waiting = answer(start, 'Anna', 2_000)
  expect(waiting.duel!.open).toBeDefined()
  expect(looksSame(start.duel, waiting.duel!)).toBe(true)
  expect(nextDuelChangeAt(waiting)).toBe(OPEN + 2_300)
  expect(winnerOfLast(answer(waiting, 'Host', 1_950, { delay: 200 }))).toBe('Host')
  expect(winnerOfLast(next(waiting))).toBe('Anna')
})

test('nobody can claim more time than their connection explains', () => {
  const start = seen(seen(duelOf('Anna'), 'Host', 100), 'Anna', 5_000)
  const timeOf = (lobby: Lobby) => lobby.duel!.open!.answers[0]!.ms
  const claim = (name: string, now: number) =>
    timeOf(answerInDuel(start, idOf(start, name), { type: 'guess', number: 1, round: 0, digits: '0', ms: 0 }, OPEN + now))
  expect(claim('Host', 6_000)).toBe(5_900)
  expect(claim('Anna', 6_000)).toBe(6_000 - MAX_ALLOWANCE_MS)
})

test('with two players, a wrong answer gives the other one the point', () => {
  const start = seen(seen(duelOf('Anna'), 'Host', 0), 'Anna', 0)
  const lobby = answer(start, 'Anna', 1_000, { isRight: false })
  expect(pointsOf(lobby)).toEqual([1, 0])
  expect(lobby.duel!.last!.ms).toBeUndefined()
})

test('if both are wrong, whoever answered last gets the point, even if it arrived first', () => {
  const start = seen(seen(duelOf('Anna'), 'Host', 300), 'Anna', 0)
  const lobby = answer(start, 'Anna', 1_000, { isRight: false })
  expect(lobby.duel!.open).toBeDefined()
  expect(winnerOfLast(answer(lobby, 'Host', 900, { isRight: false, delay: 250 }))).toBe('Anna')
})

test('with more players, a wrong answer only puts that player out for the number', () => {
  let lobby = ['Host', 'Anna', 'Ben'].reduce((current, name) => seen(current, name, 0), duelOf('Anna', 'Ben'))
  lobby = answer(lobby, 'Anna', 1_000, { isRight: false })
  expect(publicDuel(lobby.duel!, OPEN).standings.map(({ isOut }) => isOut)).toEqual([undefined, true, undefined])
  // Only one answer each.
  expect(answer(lobby, 'Anna', 1_500)).toBe(lobby)
  lobby = answer(lobby, 'Ben', 2_000)
  expect(pointsOf(lobby)).toEqual([0, 0, 1])
  expect(publicDuel(next(lobby).duel!, 0).standings.some(({ isOut }) => isOut)).toBe(false)
})

test('nobody scores when time runs out, and a duel nobody plays ends', () => {
  let lobby = duelOf('Anna')
  const limit = answerLimitMs(lobby.duel!.open!.value)
  expect(nextDuelChangeAt(lobby)).toBe(OPEN + limit + MAX_ALLOWANCE_MS)
  expect(answer(lobby, 'Anna', limit + 1)).toBe(lobby)
  for (let i = 0; i < MAX_UNSOLVED; i++) {
    expect(lobby.duel!.isOver).toBe(false)
    lobby = next(lobby)
    expect(lobby.duel!.last).toMatchObject({ winnerId: undefined })
    if (!lobby.duel!.isOver) lobby = next(lobby)
  }
  expect(lobby.duel).toMatchObject({ isOver: true, winnerId: undefined })
  expect(nextDuelChangeAt(lobby)).toBe(Infinity)
})

test('the first to reach the target wins the duel', () => {
  let lobby = duelOf('Anna')
  for (let i = 0; i < 3; i++) {
    lobby = answer(seen(seen(lobby, 'Host', 0), 'Anna', 0), 'Anna', 1_000)
    if (i < 2) lobby = next(lobby)
  }
  expect(lobby.duel).toMatchObject({ isOver: true, winnerId: idOf(lobby, 'Anna') })
  expect(startDuel(lobby, NOW).duel).toMatchObject({ number: 2, isOver: false })
})

test('the last one left wins the duel, and the host can end it without a winner', () => {
  const lobby = duelOf('Anna', 'Ben')
  const two = advanceDuel(quitDuel(lobby, idOf(lobby, 'Anna')), OPEN)
  expect(two.duel!.isOver).toBe(false)
  const one = advanceDuel(removeMember(two, idOf(lobby, 'Ben'))!, OPEN)
  expect(one.duel).toMatchObject({ isOver: true, winnerId: idOf(lobby, 'Host') })
  const ended = quitDuel(lobby).duel!
  expect(ended.isOver).toBe(true)
  expect(ended.winnerId).toBeUndefined()
})

test('someone who lost the connection does not hold up the others', () => {
  const lobby = duelOf('Anna')
  const away = markAway(seen(lobby, 'Host', 0), idOf(lobby, 'Anna'), OPEN)
  expect(pointsOf(answer(away, 'Host', 1_000))).toEqual([1, 0])
})

test('ranks the winner first and those who quit last', () => {
  const one = (id: string, points: number, quit?: boolean) => ({ id, name: id, points, quit })
  const list = rankedDuelists({ winnerId: 'b', standings: [one('a', 2, true), one('b', 0), one('c', 1), one('d', 1)] })
  expect(list.map(({ id, rank }) => `${rank} ${id}`)).toEqual(['1 b', '2 c', '2 d', '4 a'])
})
