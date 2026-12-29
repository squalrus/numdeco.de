import { parseLobbyCode } from '../live/protocol'
import { readLink, type Invitation } from '../share/links'
import { pageAt, readAddress, type Page } from './address'

/** What an address shows. */
export type Route =
  | { page: Page | 'newDeck' | 'brokenLink' | 'notFound' }
  | { page: 'deck'; invitation: Invitation }
  | { page: 'lobbyRoom'; code: string }

export function readRoute(address: string, search: string): Route {
  const page = pageAt(address)
  if (page) return { page }
  if (readAddress(address).path === '/my-decks/new') return { page: 'newDeck' }
  const lobby = /^\/lobby\/([^/]+)\/?$/.exec(readAddress(address).path)
  if (lobby) {
    const code = parseLobbyCode(lobby[1]!)
    // Without a usable code, the player can type it in.
    return code === undefined ? { page: 'lobby' } : { page: 'lobbyRoom', code }
  }
  const link = readLink(address, search)
  if (link === 'broken') return { page: 'brokenLink' }
  return link ? { page: 'deck', invitation: link } : { page: 'notFound' }
}
