import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { Plugin } from 'vite'
import type { Language } from '../src/numbers/numberToWords'
import {
  isListed,
  LANGUAGES,
  PAGES,
  pageAddress,
  pageAt,
  pageLanguages,
  readAddress,
  type Page,
} from '../src/pages/address.ts'
import type { PageId } from '../src/pages/pageInfo'
import { TEXTS } from '../src/text/text.ts'

const SITE = 'https://numdeco.de'

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Every HTML file the build writes, with the page and language in it. */
export const PAGE_FILES: readonly { file: string; page: PageId; language: Language }[] = LANGUAGES.flatMap(
  (language) => {
    const folder = language === 'en' ? '' : `${language}/`
    const pages = PAGES.filter((page) => pageLanguages(page).includes(language))
    return [...pages, 'deck' as const].map((page) => ({
      file: `${folder}${fileName(page)}.html`,
      page,
      language,
    }))
  },
)

/** The same as the page's English address, such as "time-attack". */
function fileName(page: PageId): string {
  if (page === 'deck') return page
  return page === 'start' ? 'index' : pageAddress(page, 'en').slice(1)
}

/** Each theme's background, for the phone's bars around the page. Light and dark are there too, for their tiles. */
export function pageColours(): Record<string, string> {
  const css = readFileSync(resolve('src/themes/themes.css'), 'utf8')
  return Object.fromEntries([...css.matchAll(/\[data-theme='(\w+)'\] \{[^}]*--page: (#\w+);/g)].map(([, id, colour]) => [id, colour]))
}

/** Fills in the colours, language, title, description and addresses that index.html leaves open. */
export function fillPage(html: string, page: PageId, language: Language): string {
  const { title, description } = TEXTS[language].pages[page]
  const address = page === 'deck' || !isListed(page) ? ['<meta name="robots" content="noindex" />'] : addressTags(page, language)
  const colours = pageColours()
  return html
    .replace('__PAGE_LIGHT__', colours.light!)
    .replace('__PAGE_DARK__', colours.dark!)
    .replace('__PAGE_COLOURS__', JSON.stringify(colours))
    .replaceAll('__PAGE_LANGUAGE__', language)
    .replaceAll('__PAGE_TITLE__', () => escape(title))
    .replaceAll('__PAGE_DESCRIPTION__', () => escape(description))
    .replace('<!-- page address -->', () => address.join('\n    '))
}

/** The page's own address, and where to find it in other languages. */
function addressTags(page: Page, language: Language): string[] {
  const url = (language: Language) => SITE + pageAddress(page, language)
  const languages = pageLanguages(page)
  const alternate = (name: string, href: string) => `<link rel="alternate" hreflang="${name}" href="${href}" />`
  return [
    `<link rel="canonical" href="${url(language)}" />`,
    `<meta property="og:url" content="${url(language)}" />`,
    ...(languages.length > 1
      ? [...languages.map((other) => alternate(other, url(other))), alternate('x-default', url('en'))]
      : []),
  ]
}

/**
 * Writes one HTML file per page and language, because link previews and some search engines read
 * the HTML without running the app. netlify.toml sends each address to its file.
 */
export function pageHtml(): Plugin {
  return {
    name: 'page-html',
    transformIndexHtml: (html, { server, originalUrl = '/' }) => {
      if (!server) return html
      const address = originalUrl.replace(/[?#].*/, '')
      return fillPage(html, pageAt(address) ?? 'start', readAddress(address).language)
    },
    writeBundle({ dir }) {
      if (!dir) return
      const html = readFileSync(join(dir, 'index.html'), 'utf8')
      for (const { file, page, language } of PAGE_FILES) {
        const path = join(dir, file)
        mkdirSync(dirname(path), { recursive: true })
        writeFileSync(path, fillPage(html, page, language))
      }
    },
  }
}
