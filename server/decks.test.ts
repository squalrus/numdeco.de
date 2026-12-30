import { exports } from 'cloudflare:workers'
import { expect, test } from 'vitest'
import { deckId } from '../src/decks/ids'
import type { RulesetId } from '../src/numbers/numberToWords'

const KEY = 'a'.repeat(32)
const OTHER_KEY = 'b'.repeat(32)
const idOf = (values: number[], rulesetId: RulesetId = 'englishGermanRules') =>
  deckId({ kind: 'picked', challenges: values.map((value) => ({ value, rulesetId })) }, 'practice')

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

test('counts a published deck, and takes back saves and likes, but never below zero', async () => {
  const id = idOf([1, 21])
  expect(await send({ action: 'started', id })).toBe(404)
  expect((await get(`/${id}`)).status).toBe(404)
  expect(await send({ action: 'publish', id, key: KEY })).toBe(204)
  for (const action of ['started', 'started', 'completed', 'saved', 'liked', 'unliked', 'unliked']) {
    expect(await send({ action, id })).toBe(204)
  }
  expect(await countsOf(id)).toEqual({ started: 2, completed: 1, saves: 1, likes: 0 })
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

test('counts a daily deck’s likes by its day, and nothing else about it', async () => {
  const day = '2026-12-05'
  const likes = async () => (await get(`?day=${day}`)).json()
  expect(await likes()).toEqual({ likes: 0 })
  for (const action of ['liked', 'liked', 'unliked']) expect(await send({ action, day })).toBe(204)
  expect(await likes()).toEqual({ likes: 1 })
  for (const action of ['unliked', 'unliked']) await send({ action, day })
  expect(await likes()).toEqual({ likes: 0 })
  const later = `${new Date().getUTCFullYear() + 1}-12-31`
  for (const wrong of [{ action: 'started', day }, { action: 'liked', day: later }, { action: 'liked', day: '2026-02-30' }]) {
    expect(await send(wrong)).toBe(400)
  }
  expect((await get(`?day=${later}`)).status).toBe(400)
  const site = 'https://live.numdecode.workers.dev'
  expect(await send({ action: 'liked', day }, { site, origin: 'https://example.com' })).toBe(403)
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
