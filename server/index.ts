import { ALPHABET } from '../src/decks/ids'
import {
  CLOSED,
  CODE_LENGTH,
  parseIntroduction,
  parseLobbyCode,
  PROTOCOL_VERSION,
  type CreatedLobby,
} from '../src/live/protocol'

export { LobbyObject } from './LobbyObject'

const MAX_BODY_LENGTH = 1_000

/*
 * The lobby server:
 *   POST /lobbies?v=1        creates a lobby and returns its code and the host's key
 *   GET  /lobbies/<code>?v=1 connects to one by WebSocket
 *
 * Any site may call it. There are no cookies or accounts, so another site has nothing to misuse.
 */
export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)
    const [, root, code, ...rest] = url.pathname.split('/')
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
  const text = await request.text()
  let body: unknown
  try {
    body = text.length > MAX_BODY_LENGTH ? undefined : JSON.parse(text)
  } catch {
    return answer(400)
  }
  const host = parseIntroduction(body)
  if (!host) return answer(400)
  // Codes are short, so one can already be in use.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomCode()
    const key = await env.LOBBIES.getByName(code).create(code, host)
    if (key !== undefined) return answer(201, { code, key })
  }
  return answer(503)
}

function randomCode(): string {
  // 256 is a multiple of the alphabet's 32 characters, so each is equally likely.
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH))
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('')
}

function answer(status: number, body?: CreatedLobby): Response {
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
