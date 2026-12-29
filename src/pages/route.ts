import { readLink, type Invitation } from '../share/links'
import { pageAt, readAddress, type Page } from './address'

/** What an address shows. */
export type Route =
  | { page: Page | 'newDeck' | 'brokenLink' | 'notFound' }
  | { page: 'deck'; invitation: Invitation }

export function readRoute(address: string, search: string): Route {
  const page = pageAt(address)
  if (page) return { page }
  if (readAddress(address).path === '/my-decks/new') return { page: 'newDeck' }
  const link = readLink(address, search)
  if (link === 'broken') return { page: 'brokenLink' }
  return link ? { page: 'deck', invitation: link } : { page: 'notFound' }
}
