// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { generateDeck } from '../decks/deck'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import { EXAMPLE, SLIDES, TRY_OUT, WORDS } from './slides'

beforeEach(() => {
  // happy-dom may not have animations, and they don't matter here.
  Element.prototype.animate = vi.fn<Element['animate']>()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const answer = (digits: number) => {
  for (const key of [...String(digits), 'Enter']) fireEvent.keyDown(document.body, { key })
}
const isOpen = () => screen.getByRole('button', { name: 'How it works' }).getAttribute('aria-expanded') === 'true'
const seen = () => localStorage.getItem('introSeen') !== null
const reopen = () => {
  cleanup()
  render(<App />)
}
const openShared = () => {
  const deck = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 5)
  window.history.replaceState(null, '', deckLink('', deck, 'practice', 747))
  render(<App />)
}

test('the example follows the real rules', () => {
  const words = (slide: number) => SLIDES[slide]!.words.map((id) => WORDS[id].text).join('')
  expect(words(2)).toBe(numberToWords(EXAMPLE, RULESETS.englishStandard))
  expect(words(4)).toBe(numberToWords(EXAMPLE, RULESETS.englishGermanRules))
})

test('a first visit starts with the intro open, and it leads to a practice game', () => {
  render(<App />)
  expect(isOpen()).toBe(true)
  screen.getByText('forty-seven thousand five hundred eighty-three')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Next' }))
  // The games are there too, for anyone who would rather play.
  for (const name of ['Practice', 'Time Attack', 'Endless', /^Daily deck/]) screen.getByRole('button', { name })
  click('Next')
  screen.getByText('Find every space and hyphen.')
  click('Next')
  screen.getByText('fortyseventhousandfivehundredeightythree')
  click('Next')
  click('Next')
  screen.getByText('sevenandfortythousandfivehundredthreeandeighty')
  click('Try three')

  answer(1)
  screen.getByText('Try again')
  screen.getByText(/oneandtwenty is 21/)
  expect(seen()).toBe(false)
  for (const { value } of TRY_OUT) answer(value)
  screen.getByText('You’ve got it')
  expect(seen()).toBe(true)
  click('Play Practice')
  click('Play')
  screen.getByText('1 / 10')
  click('Quit')
  click('Other games')
  expect(isOpen()).toBe(false)
})

test('Skip closes the intro and is remembered, and How it works opens and closes it again', () => {
  render(<App />)
  click('Next')
  reopen()
  expect(isOpen()).toBe(true)
  click('Skip')
  expect(isOpen()).toBe(false)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Play today' }))
  reopen()
  expect(isOpen()).toBe(false)

  click('How it works')
  screen.getByText('Start with a normal number')
  click('How it works')
  expect(screen.queryByText('Start with a normal number')).toBeNull()
})

test('leaving the numbers to try goes back to the start screen, and only Got it counts as seen', () => {
  render(<App />)
  for (let step = 1; step < SLIDES.length; step++) click('Next')
  click('Try three')
  act(() => window.history.back())
  expect(isOpen()).toBe(true)
  for (let step = 1; step < SLIDES.length; step++) click('Next')
  click('Try three')
  click('Got it')
  expect(isOpen()).toBe(false)
  expect(seen()).toBe(true)
})

test('the intro leads back to a shared game, from any step or at its end', () => {
  openShared()
  click('New here? See how it works')
  click('Got it')
  screen.getByText('You’ve been challenged')
  expect(seen()).toBe(true)

  click('New here? See how it works')
  for (let step = 0; step < SLIDES.length; step++) click(step === SLIDES.length - 1 ? 'Try three' : 'Next')
  screen.getByRole('button', { name: 'Got it' })
  for (const { value } of TRY_OUT) answer(value)
  screen.getByText('Score to beat')
  click('Back to your shared game')
  screen.getByText('You’ve been challenged')
  expect(window.location.search).not.toBe('')
  click('Play')
  screen.getByText('1 / 10')
})
