import { expect, test } from 'vitest'
import { ANSWER_LIMIT_MS, breakMs, rankedDuelists, revealedCount } from '../src/live/duel'
import {
  advanceDuel,
  answerInDuel,
  looksSame,
  MAX_ALLOWANCE_MS,
  MAX_UNANSWERED,
  nextDuelChangeAt,
  publicDuel,
  quitDuel,
  seenInDuel,
  startDuel,
  withoutOldDuel,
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
/** How everyone did on the last number, the best first, such as "Anna fast". */
const lastAnswers = (lobby: Lobby) =>
  lobby.duel!.last?.answers.map(({ id, mark }) => `${lobby.duel!.duelists.find((one) => one.id === id)!.name} ${mark}`)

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

test('everyone finishes the number, then the fastest right answer gets the point', () => {
  let lobby = duelOf('Anna', 'Ben', 'Cleo')
  lobby = answer(lobby, 'Anna', 2_000)
  lobby = answer(lobby, 'Ben', 3_000, { isRight: false })
  lobby = answer(lobby, 'Host', 5_000)
  expect(lobby.duel!.open).toBeDefined()
  expect(pointsOf(lobby)).toEqual([0, 0, 0, 0])
  lobby = answer(lobby, 'Cleo', 9_000)
  expect(lobby.duel!.open).toBeUndefined()
  expect(lastAnswers(lobby)).toEqual(['Anna fast', 'Host slow', 'Cleo slow', 'Ben retried'])
  expect(lobby.duel!.last!.answers[0]!.ms).toBe(2_000)
  expect(pointsOf(lobby)).toEqual([0, 1, 0, 0])
  expect(lobby.duel!.duelists.map(({ marks }) => marks)).toEqual([['slow'], ['fast'], ['retried'], ['slow']])
  expect(nextDuelChangeAt(lobby)).toBe(OPEN + 9_000 + 10_000)
  expect(next(lobby).duel!.open).toBeDefined()
})

test('a faster answer on a slow connection still wins', () => {
  const start = seen(seen(duelOf('Anna'), 'Host', 300), 'Anna', 20)
  const waiting = answer(start, 'Anna', 2_000)
  expect(lastAnswers(answer(waiting, 'Host', 1_950, { delay: 200 }))).toEqual(['Host fast', 'Anna slow'])
})

test('others see that someone answered, but not whether it was right', () => {
  const start = duelOf('Anna')
  const after = (isRight: boolean) => answer(start, 'Anna', 2_000, { isRight }).duel!
  expect(looksSame(start.duel, after(true))).toBe(false)
  expect(looksSame(after(false), after(true))).toBe(true)
  expect(publicDuel(after(true), OPEN).standings.map(({ hasAnswered }) => hasAnswered)).toEqual([undefined, true])
  // A reply to the number changes nothing for them.
  expect(looksSame(start.duel, seen(start, 'Anna', 20).duel!)).toBe(true)
})

test('remembers who has answered, even wrongly, but not who only let the time run out', () => {
  const answered = (lobby: Lobby) => publicDuel(lobby.duel!, OPEN).standings.map(({ hasPlayed }) => hasPlayed)
  const start = duelOf('Anna')
  expect(answered(start)).toEqual([undefined, undefined])
  const after = answer(start, 'Anna', 2_000, { isRight: false })
  expect(answered(after)).toEqual([undefined, true])
  const over = next(after)
  expect(over.duel!.open).toBeUndefined()
  expect(answered(over)).toEqual([undefined, true])
})

test('nobody can claim more time than their connection explains', () => {
  const start = seen(seen(duelOf('Anna'), 'Host', 100), 'Anna', 5_000)
  const timeOf = (lobby: Lobby) => lobby.duel!.open!.answers[0]!.ms
  const claim = (name: string, now: number) =>
    timeOf(answerInDuel(start, idOf(start, name), { type: 'guess', number: 1, round: 0, digits: '0', ms: 0 }, OPEN + now))
  expect(claim('Host', 6_000)).toBe(5_900)
  expect(claim('Anna', 6_000)).toBe(6_000 - MAX_ALLOWANCE_MS)
})

test('only the first answer counts, and nobody gets a point if all are wrong', () => {
  let lobby = answer(duelOf('Anna'), 'Anna', 1_000, { isRight: false })
  expect(answer(lobby, 'Anna', 1_500)).toBe(lobby)
  lobby = answer(lobby, 'Host', 2_000, { isRight: false })
  expect(pointsOf(lobby)).toEqual([0, 0])
  expect(lastAnswers(lobby)).toEqual(['Anna retried', 'Host retried'])
})

test('a number ends when its time is up, even if not everyone has answered', () => {
  const start = duelOf('Anna')
  expect(nextDuelChangeAt(start)).toBe(OPEN + ANSWER_LIMIT_MS + MAX_ALLOWANCE_MS)
  expect(answer(start, 'Anna', ANSWER_LIMIT_MS + 1)).toBe(start)
  const lobby = next(answer(start, 'Anna', 1_000, { isRight: false }))
  expect(lastAnswers(lobby)).toEqual(['Anna retried', 'Host retried'])
  expect(lobby.duel!.last!.answers[1]!.ms).toBeUndefined()
})

test('a duel nobody plays ends, but not one where everyone is wrong', () => {
  const play = (change: (lobby: Lobby) => Lobby) => {
    let lobby = duelOf('Anna')
    for (let i = 0; i < MAX_UNANSWERED; i++) {
      expect(lobby.duel!.isDecided).toBeUndefined()
      lobby = next(next(change(lobby)))
    }
    return lobby.duel!
  }
  const unplayed = play((lobby) => lobby)
  expect(unplayed).toMatchObject({ isOver: true, winnerId: undefined })
  expect(play((lobby) => answer(lobby, 'Anna', 1_000, { isRight: false })).isOver).toBe(false)
})

/** A duel whose last point Anna has just won. */
function decided(): Lobby {
  let lobby = duelOf('Anna')
  for (let i = 0; i < 3; i++) {
    if (i > 0) lobby = next(lobby)
    lobby = answer(answer(lobby, 'Anna', 1_000), 'Host', 2_000)
  }
  return lobby
}

test('the first to reach the target wins the duel, once the last number was revealed', () => {
  const lobby = decided()
  const winnerId = idOf(lobby, 'Anna')
  expect(lobby.duel).toMatchObject({ isOver: false, isDecided: true, winnerId })
  expect(startDuel(lobby, NOW)).toBe(lobby)
  // No number follows, so this break is shorter.
  expect(nextDuelChangeAt(lobby)).toBe(OPEN + 3 * 2_000 + 2 * breakMs(2) + breakMs(2, true))
  expect(breakMs(2, true)).toBeLessThan(breakMs(2))
  const over = next(lobby)
  expect(over.duel).toMatchObject({ isOver: true, winnerId })
  expect(nextDuelChangeAt(over)).toBe(Infinity)
  expect(startDuel(over, NOW).duel).toMatchObject({ number: 2, isOver: false })
})

test('quitting during the last reveal changes nothing', () => {
  const lobby = decided()
  const winnerId = idOf(lobby, 'Anna')
  expect(quitDuel(lobby, winnerId)).toBe(lobby)
  const left = next(removeMember(lobby, winnerId)!)
  expect(left.duel).toMatchObject({ isOver: true, winnerId })
  expect(quitDuel(lobby).duel).toMatchObject({ isOver: true, winnerId })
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
  const one = (id: string, points: number, quit?: boolean) => ({ id, name: id, points, marks: [], quit })
  const list = rankedDuelists({ winnerId: 'b', standings: [one('a', 2, true), one('b', 0), one('c', 1), one('d', 1)] })
  expect(list.map(({ id, rank }) => `${rank} ${id}`)).toEqual(['1 b', '2 c', '2 d', '4 a'])
})

test.each([1, 2, 8, 50])('reveals %i answers one by one, with everything shown well before the break ends', (count) => {
  expect(revealedCount(count, -1_000)).toBe(0)
  const shown = Array.from({ length: breakMs(count, true) }, (_, ms) => revealedCount(count, ms))
  expect([...new Set(shown)]).toEqual(Array.from({ length: count + 1 }, (_, i) => i))
  expect(revealedCount(count, breakMs(count, true) - 2_000)).toBe(count)
})

test('drops a duel saved by an older version', () => {
  const lobby = duelOf('Anna')
  expect(withoutOldDuel(lobby)).toBe(lobby)
  const duelists = lobby.duel!.duelists.map(({ id, name, points }) => ({ id, name, points }))
  const old = { ...lobby, duel: { ...lobby.duel, duelists } } as unknown as Lobby
  expect(withoutOldDuel(old).duel).toBeUndefined()
})
