// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from '../App'
import { formatDay, shortDay } from '../daily/daily'
import { generateDeck } from '../decks/deck'
import { MODES } from '../game/modes'
import { SLIDES } from '../intro/slides'
import { deckLink } from '../share/links'
import { decimal, TEXTS } from './text'

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const open = (address: string) => {
  cleanup()
  window.history.replaceState(null, '', address)
  render(<App />)
}
const language = () => document.documentElement.lang
const linkTo = (name: RegExp) => screen.getByRole('link', { name }).getAttribute('href')
const GERMAN_DECK = generateDeck({ ...MODES.practice.settings, rulesetId: 'german' }, 5)
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

test('the address alone decides the language', () => {
  open('/')
  screen.getByRole('button', { name: 'Practice' })
  click('Menu')
  screen.getByRole('button', { name: 'Number language: English' })
  expect(language()).toBe('en')

  for (const address of ['/de/', '/de']) {
    open(address)
    screen.getByRole('button', { name: 'Training' })
    click('Menü')
    screen.getByRole('button', { name: 'Sprache der Zahlen: Deutsch' })
    expect(language()).toBe('de')
  }
})

test.each([
  ['/', '/de/'],
  ['/about', '/de/about'],
  ['/privacy', '/de/privacy'],
])('the picker links %s and %s to each other', (english, german) => {
  open(english)
  click('Menu')
  click(/^Number language/)
  expect(linkTo(/^Deutsch/)).toBe(german)
  open(german)
  click('Menü')
  click(/^Sprache der Zahlen/)
  expect(linkTo(/^English/)).toBe(english)
})

test('links on German pages stay German, except to the changelog', () => {
  open('/de/about')
  expect(linkTo(/^Num Decode/)).toBe('/de/')
  click('Menü')
  expect(linkTo(/^Datenschutz$/)).toBe('/de/privacy')
  expect(linkTo(/^Über$/)).toBe('/de/about')
  expect(linkTo(/^Neuigkeiten v\d/)).toBe('/changelog')
})

test('a missing German page is in German, and leads to the German start', () => {
  open('/de/nowhere')
  screen.getByRole('heading', { name: 'vierhundertvier' })
  click('Zum Start')
  expect(window.location.pathname).toBe('/de/')
})

test('a shared German deck is in German, and corrects an address that says otherwise', () => {
  const link = deckLink('', GERMAN_DECK, 'practice', 5)
  expect(link).toMatch(/^\/de\/d\//)
  for (const address of [link, link.replace('/de/', '/')]) {
    open(address)
    screen.getByText('Du wurdest herausgefordert')
    expect(window.location.pathname + window.location.search).toBe(link)
  }
  click('Zum Start')
  expect(window.location.pathname).toBe('/de/')
})

test('How it works is hidden in German', () => {
  localStorage.clear()
  open('/de/')
  expect(screen.queryByRole('button', { name: 'So geht’s' })).toBeNull()
  open(deckLink('', GERMAN_DECK, 'practice', 5))
  expect(screen.queryByRole('button', { name: /So geht’s/ })).toBeNull()
  open('/')
  screen.getByRole('button', { name: 'How it works' })
})

test('dates and decimals follow the language', () => {
  expect(shortDay(TEXTS.de, '2026-12-28', true)).toBe('Mo 28. Dez')
  expect(formatDay(TEXTS.de, '2026-12-28', '2027-01-01')).toBe('28. Dezember 2026')
  expect(decimal(TEXTS.de, 1234.56)).toBe('1234,6')
  expect(decimal(TEXTS.en, 1234.56)).toBe('1234.6')
})

test('every language has a text for every slide and weekday', () => {
  for (const text of Object.values(TEXTS)) {
    expect(text.intro.slides).toHaveLength(SLIDES.length)
    expect(text.calendar.weekdays).toHaveLength(7)
  }
})
