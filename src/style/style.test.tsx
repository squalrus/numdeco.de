// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { App } from '../App'
import { COLOUR_PURPOSES, GRAPH_COLOUR_PURPOSES } from './patterns'
import { coloursIn, textSizes } from './readCss'

// The app loads the page only when it's opened, which can take longer than a test waits.
beforeAll(async () => void (await import('./StylePage')))

/** Waits by text, because looking for a role checks every element of this long page, which is slow. */
const openPage = async () => {
  window.history.replaceState(null, '', '/style')
  render(<App />)
  // Drawing it the first time can take over a second, the usual limit, while other tests run.
  await screen.findByText('Visual patterns', {}, { timeout: 4000 })
}

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

test('every colour has a purpose, and every purpose a colour', () => {
  const names = (path: string) => coloursIn(path).map(({ name }) => name)
  expect(names('index.css')).toEqual(Object.keys(COLOUR_PURPOSES))
  expect(names('results/DayGraph.css')).toEqual(Object.keys(GRAPH_COLOUR_PURPOSES))
})

test('finds the text sizes, smallest first', () => {
  const sizes = textSizes()
  expect(sizes.length).toBeGreaterThan(0)
  expect(sizes.map(({ rem }) => rem)).toEqual(sizes.map(({ rem }) => rem).sort((a, b) => a - b))
})

test('text up to 1.5rem only uses the named sizes', () => {
  const unnamed = textSizes().filter(({ rem, name }) => rem <= 1.5 && name === undefined)
  expect(unnamed).toEqual([])
  // One nothing uses isn't needed.
  expect(textSizes().filter(({ count }) => count === 0)).toEqual([])
})

test('previews every theme without saving or buying it', async () => {
  await openPage()
  fireEvent.click(screen.getByRole('button', { name: 'Themes' }))
  // The first is in the section of all themes, before the samples of tiles.
  fireEvent.click(screen.getAllByRole('button', { name: 'Cyberpunk' })[0]!)
  expect(document.documentElement.dataset.theme).toBe('cyberpunk')
  expect(localStorage.getItem('theme')).toBeNull()
  expect(localStorage.getItem('coins')).toBeNull()
  delete document.documentElement.dataset.theme
})

test('sections fold away, and the navigation opens the one it leads to', async () => {
  await openPage()
  const open = () => [...document.querySelectorAll('.style-page details[open] h2')].map((heading) => heading.textContent)
  expect(open()[0]).toBe('Deck cards')
  expect(open()).not.toContain('Icons')
  fireEvent.click(screen.getByRole('button', { name: 'Icons' }))
  expect(open()).toContain('Icons')
  fireEvent.click(screen.getByRole('button', { name: 'Open all' }))
  fireEvent.click(screen.getByRole('button', { name: 'Close all' }))
  expect(open()).toEqual([])
})

test('the page opens at its address, and only in English', async () => {
  await openPage()
  fireEvent.click(screen.getByRole('button', { name: 'Open all' }))
  screen.getByText('--on-accent')
  screen.getByText('SoundIcon')
  // Whatever the site's own theme is, one sample is light and the other dark.
  const [light, dark] = document.querySelectorAll<HTMLElement>('.style-sample')
  const page = coloursIn('index.css').find(({ name }) => name === 'page')!
  expect(light!.style.getPropertyValue('--page')).toBe(page.light)
  expect(dark!.style.getPropertyValue('--page')).toBe(page.dark)
  cleanup()
  window.history.replaceState(null, '', '/de/style')
  render(<App />)
  screen.getByRole('heading', { name: 'vierhundertvier' })
})
