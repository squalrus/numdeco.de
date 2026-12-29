import type { Language } from '../numbers/numberToWords'

/** The start of every address in a language. English has none, so it stays at the bare domain. */
const PREFIXES: Record<Language, string> = { en: '', de: '/de' }

export const LANGUAGES = Object.keys(PREFIXES) as Language[]

/** The pages search engines should list. Shared decks aren't here, because there is no end of them. */
export const PAGE_PATHS = {
  start: '/',
  about: '/about',
  privacy: '/privacy',
  changelog: '/changelog',
} as const

export type ListedPage = keyof typeof PAGE_PATHS

export const LISTED_PAGES = Object.keys(PAGE_PATHS) as ListedPage[]

/** The languages a page exists in. The changelog's entries are only in English. */
export function pageLanguages(page: ListedPage): readonly Language[] {
  return page === 'changelog' ? ['en'] : LANGUAGES
}

/** Where a page is in a language, such as "/de/about", or in English if it has no other. */
export function pageAddress(page: ListedPage, language: Language): string {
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

/** The page at an address, if it's one of the listed ones and exists in that language. */
export function pageAt(address: string): ListedPage | undefined {
  const { language, path } = readAddress(address)
  return LISTED_PAGES.find((page) => PAGE_PATHS[page] === path && pageLanguages(page).includes(language))
}
