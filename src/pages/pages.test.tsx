// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import indexHtml from '../../index.html?raw'
import netlify from '../../netlify.toml?raw'
import sitemap from '../../public/sitemap.xml?raw'
import { fillPage } from '../../scripts/pageHtml'
import { App } from '../App'
import { TEXTS } from '../text/text'
import { PAGE_PATHS, type PageId } from './pageInfo'

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const pages = Object.entries(PAGE_PATHS) as [keyof typeof PAGE_PATHS, string][]

test.each(pages)('%s has its own title, in the HTML and in the app', (page, path) => {
  const { title } = TEXTS.en.pages[page]
  const html = fillPage(indexHtml, page)
  expect(html).toContain(`<title>${title}</title>`)
  expect(html).toContain(`<link rel="canonical" href="https://numdeco.de${path}" />`)
  expect(html).not.toContain('__PAGE')
  window.history.replaceState(null, '', path)
  render(<App />)
  expect(document.title).toBe(title)
})

test('the title follows the language', () => {
  localStorage.setItem('ruleset', 'german')
  render(<App />)
  expect(document.title).toBe(TEXTS.de.pages.start.title)
})

test('shared decks stay out of search results', () => {
  const html = fillPage(indexHtml, 'deck')
  expect(html).toContain('noindex')
  expect(html).not.toContain('canonical')
  expect(html).not.toContain('og:url')
})

test('every page is in netlify.toml, and in the sitemap if it should be found', () => {
  for (const page of Object.keys(TEXTS.en.pages) as PageId[]) {
    if (page !== 'start') expect(netlify).toContain(`to = "/${page}.html"`)
  }
  const listed = [...sitemap.matchAll(/<loc>https:\/\/numdeco\.de(.+?)<\/loc>/g)].map(([, path]) => path)
  expect(listed).toEqual(Object.values(PAGE_PATHS))
})

test('titles and descriptions fit in search results', () => {
  for (const { pages } of Object.values(TEXTS)) {
    for (const { title, description } of Object.values(pages)) {
      expect(title.length).toBeLessThanOrEqual(60)
      expect(description.length).toBeLessThanOrEqual(160)
    }
  }
})
