import { runInDurableObject } from 'cloudflare:test'
import { env, exports } from 'cloudflare:workers'
import { expect, test } from 'vitest'
import { dailyDeck } from '../src/daily/daily'
import { generateDeck } from '../src/decks/deck'
import { deckId } from '../src/decks/ids'
import { MODES } from '../src/game/modes'
import { setUpTables } from './DecksObject'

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

test('no deck can be counted, liked or asked for by its ID', async () => {
  const ids = [
    deckId({ kind: 'picked', challenges: [2, 22].map((value) => ({ value, rulesetId: 'englishGermanRules' as const })) }, 'practice'),
    deckId(generateDeck({ ...MODES.endless.settings, rulesetId: 'englishGermanRules' }, 4), 'endless'),
    deckId(dailyDeck('2026-12-06', 'englishGermanRules'), 'practice'),
  ]
  for (const id of ids) {
    for (const action of ['publish', 'takeDown', 'started', 'completed', 'liked', 'unliked']) expect(await send({ action, id })).toBe(400)
    expect((await get(`/${id}`)).status).toBe(404)
  }
  // The list of popular decks is gone too.
  for (const query of ['', '?language=en', '?language=en&type=all&period=all']) expect((await get(query)).status).toBe(400)
})

test('refuses broken requests, and changes from other sites', async () => {
  const day = '2026-12-08'
  for (const wrong of [null, { action: 'liked' }, { action: 'disliked', day }]) expect(await send(wrong)).toBe(400)
  const site = 'https://live.numdecode.workers.dev'
  const like = { action: 'liked', day }
  expect(await send(like, { site, origin: 'https://deploy-preview-1--numdecode.netlify.app' })).toBe(403)
  expect(await send(like, { site })).toBe(204)
})

test('counts a daily deck’s likes and finished games by its day, and nothing else about it', async () => {
  const day = '2026-12-05'
  const counts = async () => (await get(`?day=${day}`)).json()
  expect(await counts()).toEqual({ completed: 0, likes: 0 })
  for (const action of ['completed', 'liked', 'liked', 'completed', 'unliked']) expect(await send({ action, day })).toBe(204)
  expect(await counts()).toEqual({ completed: 2, likes: 1 })
  for (const action of ['unliked', 'unliked']) await send({ action, day })
  expect(await counts()).toEqual({ completed: 2, likes: 0 })
  const later = `${new Date().getUTCFullYear() + 1}-12-31`
  for (const wrong of [{ action: 'started', day }, { action: 'liked', day: later }, { action: 'liked', day: '2026-02-30' }]) {
    expect(await send(wrong)).toBe(400)
  }
  expect((await get(`?day=${later}`)).status).toBe(400)
  const site = 'https://live.numdecode.workers.dev'
  expect(await send({ action: 'liked', day }, { site, origin: 'https://example.com' })).toBe(403)
})

test('returns a month’s counts at once, without the days nobody finished or likes', async () => {
  for (const day of ['2026-11-30', '2026-12-01', '2026-12-31']) await send({ action: 'completed', day })
  for (const action of ['liked', 'unliked']) await send({ action, day: '2026-12-15' })
  const days = (await (await get('?month=2026-12')).json()) as { day: string }[]
  expect(days).toContainEqual({ day: '2026-12-01', completed: 1, likes: 0 })
  expect(days).toContainEqual({ day: '2026-12-31', completed: 1, likes: 0 })
  expect(days.map(({ day }) => day)).not.toContain('2026-12-15')
  expect(days.every(({ day }) => day.startsWith('2026-12-'))).toBe(true)
  expect(await (await get('?month=2026-10')).json()).toEqual([])
  for (const wrong of ['2026-13', '2026', '2019-12', '', '2026-12-01']) expect((await get(`?month=${wrong}`)).status).toBe(400)
})

test('counts a message that arrives again only once', async () => {
  const day = '2026-12-06'
  const once = 'c'.repeat(32)
  for (let i = 0; i < 2; i++) expect(await send({ action: 'completed', day, once })).toBe(204)
  expect(await send({ action: 'completed', day, once: 'd'.repeat(32) })).toBe(204)
  expect(await (await get(`?day=${day}`)).json()).toEqual({ completed: 2, likes: 0 })
  expect(await send({ action: 'completed', day, once: 'someone' })).toBe(400)
})

test('limits how often one visitor can count the same daily deck', async () => {
  const day = '2026-12-09'
  const statuses: number[] = []
  // Twice the limit and one more, in case a new minute starts halfway.
  for (let i = 0; i < 21; i++) statuses.push(await send({ action: 'liked', day }, { visitor: 'busy' }))
  expect(statuses[0]).toBe(204)
  expect(statuses).toContain(429)
})

const tablesOf = (sql: SqlStorage) => sql.exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'").toArray().map(({ name }) => name)

test('deletes the other decks it kept until 1.2.0, and keeps the daily ones', async () => {
  const { tables, days, received } = await runInDurableObject(env.DECKS.getByName('published'), (_, { storage: { sql } }) => {
    sql.exec('CREATE TABLE decks (id TEXT PRIMARY KEY, language TEXT NOT NULL, type TEXT NOT NULL, likes INTEGER NOT NULL)')
    sql.exec('CREATE INDEX decks_popular ON decks (language, likes)')
    sql.exec(`INSERT INTO decks VALUES ('p1', 'en', 'picked', 5), ('g1', 'en', 'endless', 2)`)
    sql.exec('CREATE TABLE recent_likes (id TEXT NOT NULL, day TEXT NOT NULL, likes INTEGER NOT NULL, PRIMARY KEY (id, day)) WITHOUT ROWID')
    sql.exec(`INSERT INTO recent_likes VALUES ('g1', '2026-12-05', 2), ('2026-12-05', '2026-12-05', 3)`)
    sql.exec(`INSERT INTO days (day, completed, likes) VALUES ('2026-12-05', 4, 3)`)
    sql.exec(`INSERT INTO received VALUES ('a', 1)`)
    setUpTables(sql)
    setUpTables(sql)
    return { tables: tablesOf(sql), days: sql.exec('SELECT day, completed, likes FROM days').toArray(), received: sql.exec('SELECT once FROM received').toArray() }
  })
  expect(tables).toEqual(expect.arrayContaining(['days', 'received']))
  expect(tables).not.toContain('decks')
  expect(tables).not.toContain('recent_likes')
  expect(days).toEqual([{ day: '2026-12-05', completed: 4, likes: 3 }])
  expect(received).toEqual([{ once: 'a' }])
})

test('updates a table from before finished daily decks were counted', async () => {
  const days = await runInDurableObject(env.DECKS.getByName('older'), (_, { storage: { sql } }) => {
    sql.exec('DROP TABLE days')
    sql.exec('CREATE TABLE days (day TEXT PRIMARY KEY, likes INTEGER NOT NULL)')
    sql.exec(`INSERT INTO days VALUES ('2026-12-05', 3)`)
    setUpTables(sql)
    setUpTables(sql)
    return sql.exec('SELECT day, completed, likes FROM days').toArray()
  })
  expect(days).toEqual([{ day: '2026-12-05', completed: 0, likes: 3 }])
})
