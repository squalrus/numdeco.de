// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { App } from '../App'
import { saveDailyScore } from '../daily/daily'
import { challengeAt, generateDeck } from '../decks/deck'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { pastGames } from '../results/history'
import { deckLink } from '../share/links'
import { readRoute } from './route'

beforeEach(() => {
  // Before the first game, the home screen has no past days.
  saveDailyScore('2026-12-28', 500)
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const DECK = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 5)
const open = (address: string) => {
  cleanup()
  // A new entry, as if the player came from another site.
  window.history.pushState(null, '', address)
  render(<App />)
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const openPage = (name: string) => fireEvent.click(screen.getByRole('link', { name }))
const back = () => act(() => window.history.back())
const forward = () => act(() => window.history.forward())
const heading = (name: string | RegExp) => screen.getByRole('heading', { name })
const address = () => window.location.pathname + window.location.search
const type = (value: number) => {
  for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
}

test.each([
  ['Practice', '/practice', 'Practice'],
  ['Time Attack', '/time-attack', 'Time Attack'],
  ['Endless', '/endless', 'Endless'],
  ['Play today', '/daily', /^Daily deck · /],
  ['All past days', '/past-days', 'Daily decks'],
  ['Decks', '/popular-decks', 'Decks'],
  ['Stats', '/stats', 'Stats'],
  ['Play with friends', '/lobby', 'Play with friends'],
])('%s has the address %s, which works on its own and with Back and Forward', (button, path, title) => {
  open('/')
  fireEvent.click(screen.queryByRole('button', { name: button }) ?? screen.getByRole('link', { name: button }))
  expect(address()).toBe(path)
  heading(title)
  back()
  expect(address()).toBe('/')
  heading('Read German-style numbers, type the digits')
  forward()
  heading(title)
  for (const direct of [path, `${path}/`]) {
    open(direct)
    heading(title)
  }
})

test('the game waits until the player is ready, and going back quits it', () => {
  open('/')
  click('Practice')
  expect(screen.queryByText('1 / 10')).toBeNull()
  click('Play')
  screen.getByText('1 / 10')
  back()
  heading('Practice')
  screen.getByRole('button', { name: 'Play' })
  // Nothing was answered, so it doesn't count.
  expect(pastGames()).toHaveLength(0)

  open(deckLink('', DECK, 'practice', 5))
  click('Play')
  type(challengeAt(DECK, 0)!.value)
  back()
  expect(pastGames()).toMatchObject([{ quit: true, deck: DECK }])
  forward()
  screen.getByRole('button', { name: 'Play again for fun' })
})

test('buttons that lead back use the entry that is already there', () => {
  open('/')
  openPage('Decks')
  openPage('Num Decode, home')
  heading('Read German-style numbers, type the digits')
  // Forward still leads on, so these went back instead of adding entries.
  forward()
  heading('Decks')
  openPage('My decks')
  click('New deck')
  click('Back')
  expect(address()).toBe('/my-decks')
  forward()
  expect(address()).toBe('/my-decks/new')
})

test('the navigation is on every screen except while playing, and shows where you are', () => {
  const current = () => screen.queryByRole('navigation', { name: 'Main' })?.querySelector('[aria-current]')?.textContent
  open('/stats')
  expect(current()).toBe('Stats')
  openPage('Decks')
  expect(current()).toBe('Decks')
  openPage('My decks')
  expect(address()).toBe('/my-decks')
  expect(current()).toBe('Decks')
  openPage('Home')
  expect(current()).toBe('Home')
  click('Practice')
  screen.getByRole('navigation', { name: 'Main' })
  expect(current()).toBeUndefined()
  click('Play')
  expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull()
})

test('a game in Stats opens its deck’s page, which leads back there', () => {
  open(deckLink('', DECK, 'practice', 0))
  click('Play')
  for (let i = 0; i < 10; i++) type(challengeAt(DECK, i)!.value)
  open('/stats')
  // The first is the personal best, and the last is the game itself.
  fireEvent.click(screen.getAllByRole('button', { name: 'View Practice' }).at(-1)!)
  expect(address()).toBe(deckLink('', DECK, 'practice', 0))
  click('Play again for fun')
  screen.getByText('1 / 10')
  // The game took no entry of its own.
  click('Quit')
  act(() => window.history.back())
  heading('Stats')
})

test('the intro covers a page, and Back closes it', () => {
  localStorage.clear()
  // happy-dom may not have animations.
  Element.prototype.animate = () => ({}) as Animation
  open('/')
  click('Practice')
  click('New here? See how it works')
  click('Next')
  back()
  heading('Practice')
  expect(address()).toBe('/practice')
})

test('a game moves to its deck’s address, so copying that gives the same numbers', () => {
  open('/')
  click('Practice')
  click('Play')
  const link = address()
  expect(link).toMatch(/^\/d\/\w{8}$/)
  const { page, ...route } = readRoute(link, '')
  expect(page).toBe('deck')
  const { deck } = (route as { invitation: { deck: typeof DECK } }).invitation
  const first = challengeAt(deck, 0)!
  screen.getByText(numberToWords(first.value, RULESETS[first.rulesetId]))
  for (let i = 0; i < 10; i++) type(challengeAt(deck, i)!.value)
  screen.getByText('Accuracy')
  expect(address()).toBe(link)
  back()
  expect(address()).toBe('/practice')

  click('Back to home')
  click('Play today')
  expect(address()).toBe('/daily')
  click('Play')
  expect(address()).toMatch(/^\/d\/\w{8}$/)
  click('Quit')
  expect(address()).toBe('/daily')
})

test('an unknown address under My decks is a missing page', () => {
  open('/my-decks/nope')
  heading('fourhundredfour')
})
