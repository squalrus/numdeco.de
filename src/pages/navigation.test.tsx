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
  localStorage.setItem('introSeen', '1')
  // Before the first game, the start screen has no past days.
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
  ['Decks', '/my-decks', 'Decks'],
  ['History', '/history', 'History'],
  ['Play with friends', '/lobby', 'Play with friends'],
])('%s has the address %s, which works on its own and with Back and Forward', (button, path, title) => {
  open('/')
  fireEvent.click(screen.queryByRole('button', { name: button }) ?? screen.getByRole('link', { name: button }))
  expect(address()).toBe(path)
  heading(title)
  back()
  expect(address()).toBe('/')
  heading('Num Decode')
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
  heading('You’ve played this deck')
})

test('buttons that lead back use the entry that is already there', () => {
  open('/')
  openPage('Decks')
  click('New deck')
  click('Back')
  openPage('Num Decode, start')
  heading('Num Decode')
  // Forward still leads to the list, so Back went back instead of adding entries.
  forward()
  heading('Decks')
  forward()
  expect(address()).toBe('/my-decks/new')
})

test('the navigation is on every screen except while playing, and shows where you are', () => {
  const current = () => screen.queryByRole('navigation', { name: 'Main' })?.querySelector('[aria-current]')?.textContent
  open('/history')
  expect(current()).toBe('History')
  openPage('Decks')
  expect(current()).toBe('Decks')
  openPage('Popular')
  expect(address()).toBe('/popular-decks')
  expect(current()).toBe('Decks')
  openPage('Start')
  expect(current()).toBe('Start')
  click('Practice')
  screen.getByRole('navigation', { name: 'Main' })
  expect(current()).toBeUndefined()
  click('Play')
  expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull()
})

test('replaying from History starts at once, and leads back there', () => {
  open(deckLink('', DECK, 'practice', 0))
  click('Play')
  for (let i = 0; i < 10; i++) type(challengeAt(DECK, i)!.value)
  open('/history')
  // The first is the personal best, and the last is the game itself.
  fireEvent.click(screen.getAllByRole('button', { name: /^Practice/ }).at(-1)!)
  click('Play again for fun')
  screen.getByText('1 / 10')
  back()
  heading('History')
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

  click('Back to start')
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
