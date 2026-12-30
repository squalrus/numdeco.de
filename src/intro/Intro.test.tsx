// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { generateDeck } from '../decks/deck'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import { TEXTS } from '../text/text'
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
const isOnStart = () => screen.queryByRole('button', { name: 'How it works' }) !== null
const seen = () => localStorage.getItem('introSeen') !== null
const openShared = () => {
  const deck = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 5)
  window.history.replaceState(null, '', deckLink('', deck, 'practice', 747))
  render(<App />)
}

test('every slide has its own title', () => {
  expect(new Set(TEXTS.en.intro.slides.map(({ title }) => title)).size).toBe(SLIDES.length)
})

test('the example follows the real rules', () => {
  const words = (slide: number) => SLIDES[slide]!.words.map((id) => WORDS[id].text).join('')
  expect(words(2)).toBe(numberToWords(EXAMPLE, RULESETS.englishStandard))
  expect(words(4)).toBe(numberToWords(EXAMPLE, RULESETS.englishGermanRules))
})

test('a first visit shows the usual start screen, and How it works leads to a practice game', () => {
  render(<App />)
  expect(isOnStart()).toBe(true)
  expect(screen.queryByText('Start with a normal number')).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Play today’s deck' }))

  click('How it works')
  screen.getByText('forty-seven thousand five hundred eighty-three')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Next' }))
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
  click('Back to start')
  expect(isOnStart()).toBe(true)
})

test('Got it closes the slides and is remembered, but Back is not', () => {
  render(<App />)
  click('How it works')
  act(() => window.history.back())
  expect(isOnStart()).toBe(true)
  expect(seen()).toBe(false)

  click('How it works')
  click('Next')
  click('Got it')
  expect(isOnStart()).toBe(true)
  expect(seen()).toBe(true)
})

test('How it works stands out before a game until it has been seen', () => {
  render(<App />)
  const isOffered = () => screen.getByRole('button', { name: /how it works/i }).classList.contains('offer')
  click('Practice')
  expect(isOffered()).toBe(true)
  click('New here? See how it works')
  click('Got it')
  expect(isOffered()).toBe(false)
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
