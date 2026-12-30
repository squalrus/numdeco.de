import type { Language } from '../numbers/numberToWords'

/** The start of every address in a language. English has none, so it stays at the bare domain. */
const PREFIXES: Record<Language, string> = { en: '', de: '/de' }

export const LANGUAGES = Object.keys(PREFIXES) as Language[]

/** Every page with a fixed address. Shared decks aren't here, because there is no end of them. */
const PAGE_PATHS = {
  start: '/',
  daily: '/daily',
  practice: '/practice',
  timeAttack: '/time-attack',
  endless: '/endless',
  pastDays: '/past-days',
  playDeck: '/play-deck',
  popularDecks: '/popular-decks',
  myDecks: '/my-decks',
  /** Stats. It keeps its old name here, because visits are counted by it. */
  history: '/stats',
  lobby: '/lobby',
  about: '/about',
  privacy: '/privacy',
  changelog: '/changelog',
  style: '/style',
} as const

export type Page = keyof typeof PAGE_PATHS

export const PAGES = Object.keys(PAGE_PATHS) as Page[]

/** Search engines shouldn't list these: they're empty until someone has played, only hold a form, change all the time, or are for designers. */
const UNLISTED: readonly Page[] = ['playDeck', 'popularDecks', 'myDecks', 'history', 'lobby', 'style']

export function isListed(page: Page): boolean {
  return !UNLISTED.includes(page)
}

const ENGLISH_ONLY: readonly Page[] = ['changelog', 'style']

/** The languages a page exists in. */
export function pageLanguages(page: Page): readonly Language[] {
  return ENGLISH_ONLY.includes(page) ? ['en'] : LANGUAGES
}

/** Where a page is in a language, such as "/de/about", or in English if it has no other. */
export function pageAddress(page: Page, language: Language): string {
  return addressIn(pageLanguages(page).includes(language) ? language : 'en', PAGE_PATHS[page])
}

/** Splits an address into its language and the path that is the same in every language. */
export function readAddress(address: string): { language: Language; path: string } {
  for (const language of LANGUAGES) {
    const prefix = PREFIXES[language]
    if (prefix === '') continue
    if (address === prefix) return { language, path: '/' }
    if (address.startsWith(`${prefix}/`)) return { language, path: address.slice(prefix.length) }
  }
  return { language: 'en', path: address }
}

export function addressIn(language: Language, path: string): string {
  return PREFIXES[language] + path
}

/** Where a lobby is, which is also the link that invites others. */
export function lobbyAddress(code: string, language: Language): string {
  return `${pageAddress('lobby', language)}${code && `/${code}`}`
}

/** The page at an address, if it has a fixed one and exists in that language. A slash at the end is fine. */
export function pageAt(address: string): Page | undefined {
  const { language, path } = readAddress(address)
  const plain = path.replace(/(.)\/$/, '$1')
  return PAGES.find((page) => PAGE_PATHS[page] === plain && pageLanguages(page).includes(language))
}
