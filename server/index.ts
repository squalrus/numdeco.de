import { ALPHABET } from '../src/decks/ids'
import {
  isOpenDay,
  MAX_DECK_REQUEST,
  parseDayRequest,
  listableDeck,
  parseDeckRequest,
  PERIODS,
  POPULAR_TYPES,
  type DayCounts,
  type DeckCounts,
  type PopularDay,
  type PopularDeck,
} from '../src/decks/publishing'
import {
  CLOSED,
  CODE_LENGTH,
  parseIntroduction,
  parseLobbyCode,
  PROTOCOL_VERSION,
  type CreatedLobby,
} from '../src/live/protocol'
import { LANGUAGES } from '../src/pages/address'
import { LIVE_HOST, parseUsage } from '../src/usage/events'

export { DecksObject } from './DecksObject'
export { LobbyObject } from './LobbyObject'
export { UsageObject } from './UsageObject'

const MAX_BODY_LENGTH = 1_000

/*
 * The lobby server, usage counter and listed decks:
 *   POST /lobbies?v=3        creates a lobby and returns its code and the host's key
 *   GET  /lobbies/<code>?v=3 connects to one by WebSocket
 *   POST /usage              adds one to this hour's total of an event
 *   GET  /decks?language=en  lists the popular decks in a language. Can be narrowed down with
 *                            type and period: see POPULAR_TYPES and PERIODS
 *   GET  /decks?day=<day>    returns a daily deck's counts
 *   GET  /decks/<id>         returns a listed deck's counts
 *   POST /decks              publishes a deck, takes it down, or changes one of its counts.
 *                            Liking a generated deck lists it. Also changes a daily deck's counts
 *
 * Any site may use lobbies. There are no cookies or accounts, so another site has nothing to misuse.
 * Only the live site's own pages are counted, or can change listed decks.
 */
export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)
    const [, root, code, ...rest] = url.pathname.split('/')
    if (root === 'usage' && code === undefined) return count(request, env)
    if (root === 'decks' && rest.length === 0) {
      return request.method === 'POST' && code === undefined ? changeDeck(request, env) : readDecks(request, env, code)
    }
    if (root !== 'lobbies' || rest.length > 0) return answer(404)
    const isCurrent = url.searchParams.get('v') === String(PROTOCOL_VERSION)
    // Only used to count requests, and never stored by us.
    const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown'

    if (code === undefined) {
      if (request.method === 'OPTIONS') return answer(204)
      if (request.method !== 'POST') return answer(405)
      if (!isCurrent) return answer(409)
      if (!(await env.CREATE_LIMIT.limit({ key: visitor })).success) return answer(429)
      return create(request, env)
    }

    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return answer(426)
    // Stops anyone from trying codes until one works.
    if (!(await env.CONNECT_LIMIT.limit({ key: visitor })).success) return answer(429)
    if (!isCurrent) return refuse(CLOSED.outdated)
    const lobbyCode = parseLobbyCode(code)
    return lobbyCode === undefined ? refuse(CLOSED.notFound) : env.LOBBIES.getByName(lobbyCode).fetch(request)
  },
} satisfies ExportedHandler<Env>

async function create(request: Request, env: Env): Promise<Response> {
  const host = parseIntroduction(await readBody(request))
  if (!host) return answer(400)
  // Codes are short, so one can already be in use.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomCode()
    const key = await env.LOBBIES.getByName(code).create(code, host)
    if (key !== undefined) return answer(201, { code, key })
  }
  return answer(503)
}

async function count(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return answer(405)
  // Leaves out previews. A script can still fake this, so the limit matters too.
  if (request.headers.get('Origin') !== `https://${LIVE_HOST}`) return answer(403)
  // As above, only used to count requests.
  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (!(await env.USAGE_LIMIT.limit({ key: visitor })).success) return answer(429)
  const event = parseUsage(await readBody(request))
  if (!event) return answer(400)
  await env.USAGE.getByName('all').add(event)
  return answer(204)
}

async function readDecks(request: Request, env: Env, id: string | undefined): Promise<Response> {
  if (request.method !== 'GET') return answer(405)
  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (!(await env.DECKS_LIMIT.limit({ key: visitor })).success) return answer(429)
  const decks = env.DECKS.getByName('all')
  if (id === undefined) {
    const { searchParams } = new URL(request.url)
    const day = searchParams.get('day')
    if (day !== null) return isOpenDay(day, new Date()) ? answer(200, await decks.countsOfDay(day)) : answer(400)
    const asked = searchParams.get('language')
    const language = LANGUAGES.find((language) => language === asked)
    // Older pages ask for neither, and only know hand-picked decks.
    const type = POPULAR_TYPES.find((type) => type === (searchParams.get('type') ?? 'picked'))
    const period = PERIODS.find((period) => period === (searchParams.get('period') ?? 'all'))
    return language && type && period ? answer(200, await decks.popular(language, type, period)) : answer(400)
  }
  const deck = listableDeck(id)
  const counts = deck && (await decks.countsOf(deck.id))
  return counts ? answer(200, counts) : answer(404)
}

async function changeDeck(request: Request, env: Env): Promise<Response> {
  // Previews use this server too, but mustn't change it. A local server takes changes from anywhere.
  const isDeployed = new URL(request.url).hostname.endsWith('.workers.dev')
  if (isDeployed && request.headers.get('Origin') !== `https://${LIVE_HOST}`) return answer(403)
  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (!(await env.DECKS_LIMIT.limit({ key: visitor })).success) return answer(429)
  const body = await readBody(request, MAX_DECK_REQUEST)
  const decks = env.DECKS.getByName('all')
  const dayChange = parseDayRequest(body, new Date())
  if (dayChange) {
    if (!(await env.DECK_REPEAT_LIMIT.limit({ key: `${visitor} ${dayChange.day}` })).success) return answer(429)
    await decks.changeDay(dayChange)
    return answer(204)
  }
  const change = parseDeckRequest(body)
  if (!change) return answer(400)
  const { action, id } = change
  // Always possible, however much the visitor has sent.
  if (action === 'takeDown') return answer((await decks.takeDown(id, change.key)) ? 204 : 403)
  const repeated = action === 'publish' ? visitor : `${visitor} ${id}`
  if (!(await env.DECK_REPEAT_LIMIT.limit({ key: repeated })).success) return answer(429)
  if (action === 'publish') return answer((await decks.publish(id, change.language, change.key)) ? 204 : 409)
  const { language, type, once } = change
  const lists = action === 'liked' && type !== 'picked' && !(await decks.isListed(id))
  if (lists && !(await env.DECK_LIST_LIMIT.limit({ key: visitor })).success) return answer(429)
  return answer((await decks.count({ id, language, type }, action, once)) ? 204 : 404)
}

/** The JSON in a request, or undefined if it's too long or broken. */
async function readBody(request: Request, maxLength = MAX_BODY_LENGTH): Promise<unknown> {
  const text = await request.text()
  try {
    return text.length > maxLength ? undefined : JSON.parse(text)
  } catch {
    return undefined
  }
}

function randomCode(): string {
  // 256 is a multiple of the alphabet's 32 characters, so each is equally likely.
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH))
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('')
}

function answer(status: number, body?: CreatedLobby | DayCounts | DeckCounts | (PopularDeck | PopularDay)[]): Response {
  return new Response(body && JSON.stringify(body), {
    status,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store',
      ...(body && { 'Content-Type': 'application/json' }),
    },
  })
}

/** Browsers can't read why a connection was refused, so accept it and then say why. */
function refuse(code: number): Response {
  const { 0: client, 1: server } = new WebSocketPair()
  server.accept()
  server.close(code)
  return new Response(null, { status: 101, webSocket: client })
}
