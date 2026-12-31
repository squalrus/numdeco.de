import { runInDurableObject } from 'cloudflare:test'
import { env, exports } from 'cloudflare:workers'
import { expect, test } from 'vitest'
import { hourOf } from './UsageObject'

const LIVE = 'https://numdeco.de'

function count(body: unknown, { origin = LIVE, visitor = 'someone', method = 'POST' } = {}) {
  return exports.default.fetch(
    new Request('https://live.example/usage', {
      method,
      headers: { Origin: origin, 'CF-Connecting-IP': visitor },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    }),
  )
}

const query = (sql: string) =>
  runInDurableObject(env.USAGE.getByName('all'), (_, state) => state.storage.sql.exec(sql).toArray())
const totalOf = async (event: string) =>
  (await query(`SELECT COALESCE(SUM(count), 0) AS total FROM usage WHERE event = '${event}'`))[0]!.total

const GAME = { event: 'gameStarted', game: 'daily', ruleset: 'german', play: 'first' }

test('adds up the same event in one row per hour, and stores nothing else that was sent', async () => {
  const before = hourOf(new Date())
  expect((await count({ ...GAME, deckId: 'wrb1-w7v9', page: 'start' })).status).toBe(204)
  expect((await count(GAME)).status).toBe(204)
  expect((await count({ ...GAME, play: 'race' })).status).toBe(204)
  const rows = await query(`SELECT * FROM usage WHERE event = 'gameStarted' ORDER BY play, hour`)
  // More rows only if a new hour started in between.
  if (hourOf(new Date()) === before) {
    const row = { hour: before, page: '', language: '', ...GAME }
    expect(rows).toEqual([
      { ...row, count: 2 },
      { ...row, play: 'race', count: 1 },
    ])
  }
  expect(await totalOf('gameStarted')).toBe(3)
  expect((await count({ ...GAME, event: 'gameCancelled' })).status).toBe(204)
  expect(await totalOf('gameCancelled')).toBe(1)
})

test('the hours work with SQLite’s own dates, as in the README', async () => {
  expect(hourOf(new Date('2026-12-29T14:59:59Z'))).toBe('2026-12-29 14:00:00')
  await count({ event: 'introOpened' })
  const recent = await query(
    `SELECT datetime(hour, '-8 hours') AS local_hour FROM usage WHERE event = 'introOpened' AND hour >= datetime('now', '-1 day')`,
  )
  expect(recent[0]!.local_hour).toMatch(/^\d{4}-\d\d-\d\d \d\d:00:00$/)
})

test('counts only known events from the live site', async () => {
  for (const wrong of [
    null,
    'deckShared',
    { event: 'other' },
    { event: 'visit', page: '/d/wrb1-w7v9', language: 'en' },
    { event: 'visit', page: 'start' },
    { ...GAME, ruleset: 'french' },
    { event: 'deckShared', padding: 'x'.repeat(2_000) },
  ]) {
    expect((await count(wrong)).status).toBe(400)
  }
  const preview = 'https://deploy-preview-1--numdecode.netlify.app'
  expect((await count({ event: 'deckShared' }, { origin: preview })).status).toBe(403)
  expect((await count(undefined, { method: 'GET' })).status).toBe(405)
  expect(await totalOf('deckShared')).toBe(0)
})

test('limits how much one visitor can add', async () => {
  // Twice the limit and one more, in case a new minute starts halfway.
  const responses = await Promise.all(Array.from({ length: 201 }, () => count({ event: 'deckShared' }, { visitor: 'busy' })))
  const statuses = responses.map(({ status }) => status)
  expect(statuses).toContain(204)
  expect(statuses).toContain(429)
})
