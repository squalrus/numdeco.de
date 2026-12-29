import { PROTOCOL_VERSION, type CreatedLobby, type Introduction } from './protocol'

/** During development, "npm run server" runs on the same computer as the site. */
export function liveServer(): string {
  return import.meta.env.DEV ? `http://${window.location.hostname}:8787` : 'https://live.numdecode.workers.dev'
}

export function lobbySocketUrl(code: string): string {
  return `${liveServer().replace(/^http/, 'ws')}/lobbies/${code}?v=${PROTOCOL_VERSION}`
}

export type CreateProblem = 'outdated' | 'tooMany' | 'failed'

export async function createLobby({ name, role }: Introduction): Promise<CreatedLobby | CreateProblem> {
  try {
    const response = await fetch(`${liveServer()}/lobbies?v=${PROTOCOL_VERSION}`, {
      method: 'POST',
      body: JSON.stringify({ name, role }),
    })
    if (response.ok) return (await response.json()) as CreatedLobby
    return response.status === 409 ? 'outdated' : response.status === 429 ? 'tooMany' : 'failed'
  } catch {
    return 'failed'
  }
}
