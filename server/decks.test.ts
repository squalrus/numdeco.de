import { runInDurableObject } from 'cloudflare:test'
import { env, exports } from 'cloudflare:workers'
import { expect, test } from 'vitest'
import { dailyDeck } from '../src/daily/daily'
import { generateDeck } from '../src/decks/deck'
import { deckId } from '../src/decks/ids'
import { MODES, type ModeId } from '../src/game/modes'
import type { RulesetId } from '../src/numbers/numberToWords'
import { setUpTables } from './DecksObject'

const KEY = 'a'.repeat(32)
const OTHER_KEY = 'b'.repeat(32)
const idOf = (values: number[], rulesetId: RulesetId = 'englishGermanRules') =>
  deckId({ kind: 'picked', challenges: values.map((value) => ({ value, rulesetId })) }, 'practice')

const generatedId = (seed: number, modeId: ModeId = 'timeAttack', rulesetId: RulesetId = 'englishGermanRules') =>
  deckId(generateDeck({ ...MODES[modeId].settings, rulesetId }, seed), modeId)
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)
const popular = async (query: string) =>
  (await (await get(`?language=en&${query}`)).json()) as { id?: string; day?: string; likes: number; recent?: number }[]

let visitors = 0
/** Each request comes from someone new, unless a visitor is given. */
function send(body: unknown, { site = 'https://live.example', origin = 'https://numdeco.de', visitor = `v${visitors++}` } = {}) {
  return exports.default
    .fetch(
      new Request(`${site}/decks`, {
        method: 'POST',
        headers: { Origin: origin, 'CF-Connecting-IP': visitor },
        body: JSON.stringify(body),
      }),
    )
    .then(({ status }) => status)
}
const get = (path: string) =>
  exports.default.fetch(new Request(`https://live.example/decks${path}`, { headers: { 'CF-Connecting-IP': `v${visitors++}` } }))
const countsOf = async (id: string) => (await get(`/${id}`)).json()

test('counts a published deck, and takes back likes, but never below zero', async () => {
  const id = idOf([1, 21])
  expect(await send({ action: 'started', id })).toBe(404)
  expect((await get(`/${id}`)).status).toBe(404)
  expect(await send({ action: 'publish', id, key: KEY })).toBe(204)
  for (const action of ['started', 'started', 'completed', 'liked', 'unliked', 'unliked']) {
    expect(await send({ action, id })).toBe(204)
  }
  expect(await countsOf(id)).toEqual({ started: 2, completed: 1, saves: 0, likes: 0 })
})

test('only the key that published a deck can take it down', async () => {
  const id = idOf([2, 22])
  expect(await send({ action: 'publish', id, key: KEY })).toBe(204)
  await send({ action: 'liked', id })
  // Trying again changes nothing.
  expect(await send({ action: 'publish', id, key: KEY })).toBe(204)
  expect(await countsOf(id)).toMatchObject({ likes: 1 })
  expect(await send({ action: 'publish', id, key: OTHER_KEY })).toBe(409)
  expect(await send({ action: 'takeDown', id, key: OTHER_KEY })).toBe(403)
  expect(await send({ action: 'takeDown', id, key: KEY })).toBe(204)
  expect((await get(`/${id}`)).status).toBe(404)
  expect(await send({ action: 'takeDown', id, key: KEY })).toBe(204)
})

test('lists each language’s decks, the most popular first and then the newest, without their keys', async () => {
  const [old, liked, german] = [idOf([3]), idOf([33]), idOf([3], 'german')]
  for (const id of [liked, old, german]) await send({ action: 'publish', id, key: KEY })
  await send({ action: 'liked', id: liked })
  const english = (await (await get('?language=en')).json()) as { id: string }[]
  const ids = english.map(({ id }) => id)
  expect(ids.indexOf(liked)).toBeLessThan(ids.indexOf(old))
  expect(ids).not.toContain(german)
  expect(JSON.stringify(english)).not.toContain(KEY)
  expect(await (await get('?language=de')).json()).toEqual([{ id: german, started: 0, completed: 0, saves: 0, likes: 0 }])
  expect((await get('?language=fr')).status).toBe(400)
})

test('refuses generated decks, broken requests, and changes from other sites', async () => {
  const id = idOf([4])
  for (const wrong of [
    null,
    { action: 'publish', id: 'wrb1-w7v9', key: KEY },
    { action: 'publish', id: `${id}x`, key: KEY },
    { action: 'publish', id },
    { action: 'publish', id, key: 'short' },
    { action: 'disliked', id },
  ]) {
    expect(await send(wrong)).toBe(400)
  }
  const site = 'https://live.numdecode.workers.dev'
  const publish = { action: 'publish', id, key: KEY }
  expect(await send(publish, { site, origin: 'https://deploy-preview-1--numdecode.netlify.app' })).toBe(403)
  expect(await send(publish, { site })).toBe(204)
})

test('counts a daily deck’s likes and finished games by its day, and nothing else about it', async () => {
  const day = '2026-12-05'
  const counts = async () => (await get(`?day=${day}`)).json()
  expect(await counts()).toEqual({ completed: 0, likes: 0 })
  for (const action of ['completed', 'liked', 'liked', 'completed', 'unliked']) expect(await send({ action, day })).toBe(204)
  expect(await counts()).toEqual({ completed: 2, likes: 1 })
  expect(await popular('type=daily')).toContainEqual({ day, completed: 2, likes: 1 })
  for (const action of ['unliked', 'unliked']) await send({ action, day })
  expect(await counts()).toEqual({ completed: 2, likes: 0 })
  // One that was finished stays on the list for all time, but not one that nobody finished or likes now.
  const unliked = '2026-12-04'
  for (const action of ['liked', 'unliked']) await send({ action, day: unliked })
  const listed = (await popular('type=daily')).map(({ day }) => day)
  expect(listed).toContain(day)
  expect(listed).not.toContain(unliked)
  expect((await popular('type=daily&period=week')).map(({ day }) => day)).not.toContain(day)
  const later = `${new Date().getUTCFullYear() + 1}-12-31`
  for (const wrong of [{ action: 'started', day }, { action: 'liked', day: later }, { action: 'liked', day: '2026-02-30' }]) {
    expect(await send(wrong)).toBe(400)
  }
  expect((await get(`?day=${later}`)).status).toBe(400)
  const site = 'https://live.numdecode.workers.dev'
  expect(await send({ action: 'liked', day }, { site, origin: 'https://example.com' })).toBe(403)
})

test('counts a message that arrives again only once', async () => {
  const day = '2026-12-06'
  const once = 'c'.repeat(32)
  for (let i = 0; i < 2; i++) expect(await send({ action: 'completed', day, once })).toBe(204)
  expect(await send({ action: 'completed', day, once: 'd'.repeat(32) })).toBe(204)
  expect(await (await get(`?day=${day}`)).json()).toEqual({ completed: 2, likes: 0 })
  expect(await send({ action: 'completed', day, once: 'someone' })).toBe(400)

  const id = idOf([606, 616])
  const like = { action: 'liked', id, once: 'e'.repeat(32) }
  // One that couldn't be counted isn't remembered.
  expect(await send(like)).toBe(404)
  await send({ action: 'publish', id, key: KEY })
  for (let i = 0; i < 2; i++) expect(await send(like)).toBe(204)
  expect(await countsOf(id)).toMatchObject({ likes: 1 })
})

test('takes the longest deck there can be', async () => {
  const id = idOf(Array.from({ length: 100 }, (_, i) => 999_999_999_999 - i))
  expect(await send({ action: 'publish', id, key: KEY })).toBe(204)
  expect((await get(`/${id}`)).status).toBe(200)
})

test('limits how often one visitor can count the same deck', async () => {
  const id = idOf([5])
  await send({ action: 'publish', id, key: KEY })
  const statuses: number[] = []
  // Twice the limit and one more, in case a new minute starts halfway.
  for (let i = 0; i < 21; i++) statuses.push(await send({ action: 'liked', id }, { visitor: 'busy' }))
  expect(statuses[0]).toBe(204)
  expect(statuses).toContain(429)
})

test('a like lists a generated deck, and taking back the last one removes it', async () => {
  const id = generatedId(1)
  for (const action of ['started', 'completed', 'unliked']) expect(await send({ action, id })).toBe(404)
  expect((await get(`/${id}`)).status).toBe(404)
  for (const action of ['liked', 'completed', 'liked', 'unliked']) expect(await send({ action, id })).toBe(204)
  expect(await countsOf(id)).toEqual({ started: 0, completed: 1, saves: 0, likes: 1 })
  expect(await send({ action: 'publish', id, key: KEY })).toBe(400)
  expect(await send({ action: 'takeDown', id, key: KEY })).toBe(400)
  expect(await send({ action: 'unliked', id })).toBe(204)
  expect((await get(`/${id}`)).status).toBe(404)
  expect((await popular('type=all&period=today')).map(({ id }) => id)).not.toContain(id)
})

test('a like never lists a hand-picked deck, or a daily one by its ID', async () => {
  const id = idOf([6, 66])
  expect(await send({ action: 'liked', id })).toBe(404)
  expect((await get(`/${id}`)).status).toBe(404)
  const daily = deckId(dailyDeck('2026-12-06', 'englishGermanRules'), 'practice')
  expect(await send({ action: 'liked', id: daily })).toBe(400)
})

test('narrows the popular decks down to a type and a period', async () => {
  const [practice, endless, picked] = [generatedId(2, 'practice'), generatedId(2, 'endless'), idOf([7, 77])]
  const day = '2026-12-07'
  await send({ action: 'publish', id: picked, key: KEY })
  for (const id of [practice, endless, endless, picked]) await send({ action: 'liked', id })
  await send({ action: 'liked', day })
  await send({ action: 'liked', id: generatedId(3, 'practice', 'german') })
  // As if they had been given earlier.
  await runInDurableObject(env.DECKS.getByName('all'), (_, { storage }) => {
    storage.sql.exec('UPDATE recent_likes SET day = ? WHERE id = ?', daysAgo(6), practice)
    storage.sql.exec('UPDATE recent_likes SET day = ? WHERE id = ?', daysAgo(7), picked)
  })

  expect((await popular('type=practice')).map(({ id }) => id)).toEqual([practice])
  expect(await popular('type=endless&period=today')).toEqual([
    { id: endless, started: 0, completed: 0, saves: 0, likes: 2, recent: 2 },
  ])
  expect(await popular('type=daily&period=week')).toContainEqual({ day, completed: 0, likes: 1, recent: 1 })
  const names = async (query: string) => (await popular(query)).map(({ id, day }) => id ?? day)
  const all = [practice, endless, picked, day]
  expect(await names('type=all')).toEqual(expect.arrayContaining(all))
  const week = await names('type=all&period=week')
  expect(all.filter((name) => week.includes(name))).toEqual([practice, endless, day])
  const today = await names('type=all&period=today')
  expect(all.filter((name) => today.includes(name))).toEqual([endless, day])
  expect(today.indexOf(endless)).toBeLessThan(today.indexOf(day))
  // Older pages ask for neither, and only know hand-picked decks.
  const old = await popular('')
  expect(old.map(({ id }) => id)).toContain(picked)
  expect(old.every(({ id }) => id?.startsWith('p'))).toBe(true)
  for (const wrong of ['type=duel', 'period=year']) expect((await get(`?language=en&${wrong}`)).status).toBe(400)

  // The next like forgets days that are no longer needed.
  await send({ action: 'liked', day })
  const oldest = await runInDurableObject(env.DECKS.getByName('all'), (_, { storage }) =>
    storage.sql.exec('SELECT MIN(day) AS day FROM recent_likes').one(),
  )
  expect(oldest).toEqual({ day: daysAgo(6) })
})

test('a like weighs as much as three finished games, and daily decks leave room for others', async () => {
  const id = generatedId(4)
  const [all, daily] = await runInDurableObject(env.DECKS.getByName('crowded'), (decks) => {
    for (let i = 0; i < 60; i++) {
      const day = daysAgo(i)
      // The oldest day has the most, and the newest comes first among the rest.
      for (let games = 0; games < (i === 59 ? 4 : 2); games++) decks.changeDay({ action: 'completed', day })
    }
    decks.count({ id, language: 'en', type: 'timeAttack' }, 'liked')
    return (['all', 'daily'] as const).map((type) => decks.popular('en', type, 'all').map((deck) => ('day' in deck ? deck.day : deck.id)))
  })
  expect(all!.slice(0, 3)).toEqual([daysAgo(59), id, daysAgo(0)])
  expect(all).toHaveLength(26)
  expect(daily).toHaveLength(50)
})

test('limits how many decks one visitor can list, but not their other likes', async () => {
  const visitor = 'lister'
  const listed = generatedId(100)
  await send({ action: 'liked', id: listed })
  const statuses: number[] = []
  // Twice the limit and one more, in case a new minute starts halfway.
  for (let seed = 101; seed < 108; seed++) statuses.push(await send({ action: 'liked', id: generatedId(seed) }, { visitor }))
  expect(statuses[0]).toBe(204)
  expect(statuses).toContain(429)
  expect((await get(`/${generatedId(101 + statuses.indexOf(429))}`)).status).toBe(404)
  expect(await send({ action: 'liked', id: listed }, { visitor })).toBe(204)
})

test('keeps the decks and days from before there were types and finished daily decks', async () => {
  const { decks, days } = await runInDurableObject(env.DECKS.getByName('older'), (_, { storage: { sql } }) => {
    sql.exec('DROP TABLE decks')
    sql.exec(`CREATE TABLE decks (id TEXT PRIMARY KEY, language TEXT NOT NULL, key TEXT NOT NULL, published_at INTEGER NOT NULL,
      started INTEGER NOT NULL DEFAULT 0, completed INTEGER NOT NULL DEFAULT 0, saves INTEGER NOT NULL DEFAULT 0, likes INTEGER NOT NULL DEFAULT 0)`)
    sql.exec(`INSERT INTO decks (id, language, key, published_at, likes) VALUES ('p1', 'en', 'k', 1, 5)`)
    sql.exec('DROP TABLE days')
    sql.exec('CREATE TABLE days (day TEXT PRIMARY KEY, likes INTEGER NOT NULL)')
    sql.exec(`INSERT INTO days VALUES ('2026-12-05', 3)`)
    setUpTables(sql)
    setUpTables(sql)
    return {
      decks: sql.exec('SELECT id, type, key, likes FROM decks').toArray(),
      days: sql.exec('SELECT day, completed, likes FROM days').toArray(),
    }
  })
  expect(decks).toEqual([{ id: 'p1', type: 'picked', key: 'k', likes: 5 }])
  expect(days).toEqual([{ day: '2026-12-05', completed: 0, likes: 3 }])
})
