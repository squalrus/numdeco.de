import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { PAGE_PATHS, type PageId } from '../src/pages/pageInfo'
import { en } from '../src/text/en'

const SITE = 'https://numdeco.de'

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Fills in the title, description and address that index.html leaves open. */
export function fillPage(html: string, page: PageId): string {
  const { title, description } = en.pages[page]
  const address =
    page === 'deck'
      ? '<meta name="robots" content="noindex" />'
      : `<link rel="canonical" href="${SITE}${PAGE_PATHS[page]}" />
    <meta property="og:url" content="${SITE}${PAGE_PATHS[page]}" />`
  return html
    .replaceAll('__PAGE_TITLE__', () => escape(title))
    .replaceAll('__PAGE_DESCRIPTION__', () => escape(description))
    .replace('<!-- page address -->', () => address)
}

/**
 * Writes one HTML file per page, because link previews and some search engines read the HTML
 * without running the app. netlify.toml sends each address to its file.
 */
export function pageHtml(): Plugin {
  return {
    name: 'page-html',
    transformIndexHtml: (html, { server }) => (server ? fillPage(html, 'start') : html),
    writeBundle({ dir }) {
      if (!dir) return
      const html = readFileSync(join(dir, 'index.html'), 'utf8')
      for (const page of Object.keys(en.pages) as PageId[]) {
        writeFileSync(join(dir, page === 'start' ? 'index.html' : `${page}.html`), fillPage(html, page))
      }
    },
  }
}
