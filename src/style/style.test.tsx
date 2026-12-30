// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from '../App'
import { COLOUR_PURPOSES, GRAPH_COLOUR_PURPOSES } from './patterns'
import { coloursIn, filesUsing, textSizes } from './readCss'

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

test('every colour has a purpose, and every purpose a colour', () => {
  const names = (path: string) => coloursIn(path).map(({ name }) => name)
  expect(names('index.css')).toEqual(Object.keys(COLOUR_PURPOSES))
  expect(names('results/DayGraph.css')).toEqual(Object.keys(GRAPH_COLOUR_PURPOSES))
})

test('finds where colours and text sizes are used', () => {
  // Only checks that they're found, so a colour or size can be used in more places.
  expect(filesUsing('gold')).toContain('results/StatsScreen.css')
  expect(filesUsing('no-such-colour')).toEqual([])
  const sizes = textSizes()
  expect(sizes.some(({ files }) => files.includes('index.css'))).toBe(true)
  expect(sizes.map(({ rem }) => rem)).toEqual(sizes.map(({ rem }) => rem).sort((a, b) => a - b))
})

test('text up to 1.5rem only uses the named sizes', () => {
  const unnamed = textSizes().filter(({ rem, name }) => rem <= 1.5 && name === undefined)
  expect(unnamed).toEqual([])
  // One nothing uses isn't needed.
  expect(textSizes().filter(({ count }) => count === 0)).toEqual([])
})

test('previews every theme without saving or buying it', async () => {
  window.history.replaceState(null, '', '/style')
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: /^Cyberpunk ?50/ }))
  expect(document.documentElement.dataset.theme).toBe('cyberpunk')
  expect(localStorage.getItem('theme')).toBeNull()
  expect(localStorage.getItem('coins')).toBeNull()
  delete document.documentElement.dataset.theme
})

test('the page opens at its address, and only in English', async () => {
  window.history.replaceState(null, '', '/style')
  render(<App />)
  await screen.findByRole('heading', { name: 'Visual patterns' })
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
