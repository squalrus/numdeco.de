// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import indexHtml from '../../index.html?raw'
import netlify from '../../netlify.toml?raw'
import sitemap from '../../public/sitemap.xml?raw'
import { fillPage, PAGE_FILES, pageColours } from '../../scripts/pageHtml'
import { App } from '../App'
import { coloursIn } from '../style/readCss'
import { TEXTS } from '../text/text'
import { THEME_IDS } from '../themes/themes'
import { isListed, LANGUAGES, PAGES, pageAddress, pageLanguages } from './address'

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const pages = LANGUAGES.flatMap((language) =>
  PAGES.filter((page) => pageLanguages(page).includes(language)).map((page) => ({
    page,
    language,
    address: pageAddress(page, language),
  })),
)

test.each(pages)('$address has its own title and language, in the HTML and in the app', ({ page, language, address }) => {
  const { title } = TEXTS[language].pages[page]
  const html = fillPage(indexHtml, page, language)
  expect(html).toContain(`<html lang="${language}">`)
  expect(html).toContain(`<title>${title}</title>`)
  if (isListed(page)) expect(html).toContain(`<link rel="canonical" href="https://numdeco.de${address}" />`)
  else expect(html).toContain('noindex')
  expect(html).not.toContain('__PAGE')
  window.history.replaceState(null, '', address)
  render(<App />)
  expect(document.title).toBe(title)
  expect(document.documentElement.lang).toBe(language)
})

test('each page names its other languages, and itself', () => {
  for (const language of LANGUAGES) {
    const html = fillPage(indexHtml, 'about', language)
    expect(html).toContain('hreflang="en" href="https://numdeco.de/about"')
    expect(html).toContain('hreflang="de" href="https://numdeco.de/de/about"')
    expect(html).toContain('hreflang="x-default" href="https://numdeco.de/about"')
  }
  expect(fillPage(indexHtml, 'changelog', 'en')).not.toContain('hreflang')
})

test('shared decks stay out of search results', () => {
  for (const language of LANGUAGES) {
    const html = fillPage(indexHtml, 'deck', language)
    expect(html).toContain('noindex')
    expect(html).not.toContain('canonical')
    expect(html).not.toContain('og:url')
  }
})

test('every page is in netlify.toml, and in the sitemap if it should be found', () => {
  for (const { file, page } of PAGE_FILES) {
    if (page !== 'start') expect(netlify).toContain(`to = "/${file}"`)
  }
  const listed = [...sitemap.matchAll(/<loc>https:\/\/numdeco\.de(.+?)<\/loc>/g)].map(([, path]) => path)
  expect(listed).toEqual(pages.filter(({ page }) => isListed(page)).map(({ address }) => address))
  for (const { page, address } of pages) if (page !== 'start') expect(netlify).toContain(`from = "${address}"`)
})

test('the old addresses of Stats and the calendar lead to them', () => {
  for (const prefix of ['', '/de']) {
    for (const path of ['/past-days', '/popular-decks']) {
      expect(netlify.replaceAll('\r', '')).toContain(`from = "${prefix}${path}"\n  to = "${prefix}/daily"\n  status = 301`)
    }
    expect(netlify.replaceAll('\r', '')).toContain(`from = "${prefix}/history"\n  to = "${prefix}/stats"\n  status = 301`)
  }
})

test('the addresses of pages that are gone lead home', () => {
  for (const prefix of ['', '/de']) {
    for (const path of ['/play-deck', '/my-decks', '/my-decks/new']) {
      expect(netlify.replaceAll('\r', '')).toContain(`from = "${prefix}${path}"\n  to = "${prefix}/"\n  status = 301`)
    }
  }
})

test('titles and descriptions fit in search results', () => {
  for (const { pages } of Object.values(TEXTS)) {
    for (const { title, description } of Object.values(pages)) {
      expect(title.length).toBeLessThanOrEqual(60)
      expect(description.length).toBeLessThanOrEqual(160)
    }
  }
})

test('every theme colours the phone’s bars from the start', () => {
  const colours = pageColours()
  expect(Object.keys(colours).sort()).toEqual([...THEME_IDS].sort())
  const page = coloursIn('index.css').find(({ name }) => name === 'page')!
  const html = fillPage(indexHtml, 'start', 'en')
  expect(html).toContain(`media="(prefers-color-scheme: light)" content="${page.light}"`)
  expect(html).toContain(`media="(prefers-color-scheme: dark)" content="${page.dark}"`)

  // Runs the script from the page, as the browser does before it draws.
  const start = (saved?: string) => {
    document.head.innerHTML = html.match(/<meta name="theme-color".*>/g)!.join('')
    if (saved) localStorage.setItem('theme', saved)
    new Function(/<script>([\s\S]*?)<\/script>/.exec(html)![1]!)()
    return [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map(({ content }) => content)
  }
  expect(start()).toEqual([page.light, page.dark])
  expect(start('gone')).toEqual([page.light, page.dark])
  expect(start('ocean')).toEqual([colours.ocean, colours.ocean])
  document.head.innerHTML = ''
  delete document.documentElement.dataset.theme
})

// If this fails, the privacy page may no longer be true. Update it along with this list.
test('the privacy page covers everything the browser saves, and every other site it asks', () => {
  const sources = Object.values(
    import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.*'], { query: '?raw', import: 'default', eager: true }),
  ).join('\n')
  const keys = [...sources.matchAll(/_KEY = '(\w+)'/g)].map(([, key]) => key)
  expect(keys.sort()).toEqual(
    ['coins', 'dailyScores', 'history', 'likedDays', 'lobby', 'playerName', 'plays', 'results', 'sound', 'stars', 'stats', 'theme', 'totals', 'unsent'],
  )
  expect(sources.match(/\bfetch\(/g)).toHaveLength(4)
  // Live games use a WebSocket, made in one place.
  expect(sources.match(/new \w*WebSocket\(/g)).toHaveLength(1)
})

test('the privacy page says who to contact', () => {
  window.history.replaceState(null, '', '/privacy')
  render(<App />)
  within(screen.getByRole('main')).getByText('Squalrus Games')
  expect(screen.getAllByRole('link', { name: 'games@squalr.us' })[0]!.getAttribute('href')).toBe('mailto:games@squalr.us')
})
