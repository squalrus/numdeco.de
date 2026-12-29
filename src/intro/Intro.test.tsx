// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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
const howItWorks = () => screen.getByRole('button', { name: 'How it works' })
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

test('a first visit offers the intro among the modes, and it leads to a practice game', () => {
  render(<App />)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Practice' }))
  expect(howItWorks().className).toBe(screen.getByRole('button', { name: 'Practice' }).className)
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
  screen.getByText('1 / 10')
  click('Quit')
  click('How it works')
  screen.getByText('Start with a normal number')
})

test('skipping is remembered, but just leaving is not', () => {
  render(<App />)
  click('How it works')
  click('Next')
  click('Back')
  click('Back')
  expect(howItWorks().className).toContain('primary')
  reopen()
  expect(howItWorks().className).toContain('primary')

  click('How it works')
  click('Skip')
  expect(howItWorks().className).toBe('button text')
  reopen()
  expect(howItWorks().className).toBe('button text')
})

test('a shared game stays within reach during the whole intro', () => {
  openShared()
  click('New here? See how it works')
  for (let step = 0; step < SLIDES.length; step++) {
    screen.getByRole('button', { name: 'Back to your shared game' })
    click(step === SLIDES.length - 1 ? 'Try three' : 'Next')
  }
  screen.getByRole('button', { name: 'Back to your shared game' })
  for (const { value } of TRY_OUT) answer(value)
  screen.getByText('Score to beat')
  click('Back to your shared game')
  screen.getByText('You’ve been challenged')
  expect(window.location.search).not.toBe('')
  click('Play')
  screen.getByText('1 / 10')
})

test('going back to the shared game early does not count as seen', () => {
  openShared()
  click('New here? See how it works')
  click('Back to your shared game')
  screen.getByText('You’ve been challenged')
  expect(seen()).toBe(false)
})
