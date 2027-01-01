// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { challengeAt, generateDeck } from './decks/deck'
import { MODES, type ModeId } from './game/modes'
import { numberToWords, RULESETS, type RulesetId } from './numbers/numberToWords'
import { pastGames } from './results/history'

const SEED = 5

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance', 'setInterval', 'clearInterval'] })
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
    ;(array as Uint32Array)[0] = SEED
    return array
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
  delete document.documentElement.dataset.theme
  window.history.replaceState(null, '', '/')
})

/** The menu says it. */
const language = () => {
  fireEvent.click(screen.getByRole('button', { name: /^Men[uü]$/ }))
  const label = screen.getByRole('button', { name: /^(Number language|Sprache der Zahlen)/ }).getAttribute('aria-label')
  act(() => document.querySelector('dialog')!.close())
  return label
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
/** Each mode waits on its own page until the player is ready. */
const start = (mode: string, play = 'Play') => {
  click(mode)
  click(play)
}
const answers = (rulesetId: RulesetId, mode: ModeId = 'practice') => {
  const deck = generateDeck({ ...MODES[mode].settings, rulesetId }, SEED)
  return Array.from({ length: 10 }, (_, i) => challengeAt(deck, i)!.value)
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const words = (value: number, id: RulesetId) => numberToWords(value, RULESETS[id])
const answer = (digits: string | number) => {
  for (const key of [...String(digits), 'Enter']) {
    fireEvent.keyDown(document.activeElement ?? document.body, { key })
  }
}

test('plays a whole game in English, then another', () => {
  render(<App />)
  start('Practice')
  for (const value of answers('englishGermanRules')) {
    screen.getByText(words(value, 'englishGermanRules'))
    answer(value)
  }
  screen.getByText('100%')
  screen.getByText('S+')
  screen.getByText('10 fast')
  wait(1_000)
  click('Play again')
  screen.getByText('1 / 10')
})

test('a wrong answer keeps the same number', () => {
  render(<App />)
  start('Practice')
  const first = answers('englishGermanRules')[0]!
  answer(1)
  screen.getByText('Try again')
  screen.getByText(words(first, 'englishGermanRules'))
  answer(first)
  screen.getByText('+30')
  screen.getByText('2 / 10')
})

test('holding Enter does not skip the result', () => {
  render(<App />)
  start('Practice')
  for (const value of answers('englishGermanRules')) answer(value)
  const button = screen.getByRole('button', { name: 'Play again' })
  expect(document.activeElement).toBe(button)
  expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true })).toBe(false)
  expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true)
})

test('quitting goes back to the page of the mode, and /de/ plays in German', () => {
  render(<App />)
  start('Practice')
  click('Quit')
  screen.getByRole('heading', { name: 'Practice' })
  click('Play')
  click('Quit')
  click('Back to home')
  cleanup()
  window.history.replaceState(null, '', '/de/')
  render(<App />)
  start('Training', 'Spielen')
  expect(screen.getByText(words(answers('german')[0]!, 'german')).closest('p')?.lang).toBe('de')
})

test('no longer offers English (Standard), even to someone who had chosen it', () => {
  localStorage.setItem('ruleset', 'englishStandard')
  render(<App />)
  expect(language()).toBe('Number language: English')
  click('Menu')
  fireEvent.click(screen.getByRole('button', { name: /^Number language/ }))
  screen.getByRole('button', { name: /^English/ })
  expect(screen.queryByText('English (Standard)')).toBeNull()
})

test('switches theme and remembers it', () => {
  localStorage.setItem('theme', 'light')
  render(<App />)
  click('Switch to dark mode')
  expect(document.documentElement.dataset.theme).toBe('dark')
  cleanup()
  render(<App />)
  screen.getByRole('button', { name: 'Switch to light mode' })
})

test('typing with a button focused still goes to the answer', () => {
  render(<App />)
  start('Practice')
  screen.getByRole('button', { name: 'Quit' }).focus()
  answer(answers('englishGermanRules')[0]!)
  screen.getByText('2 / 10')
})

test('Time Attack counts down and stops when time is up', () => {
  render(<App />)
  start('Time Attack')
  expect(screen.getByRole('timer').textContent).toBe('90 s')
  for (const value of answers('englishGermanRules', 'timeAttack').slice(0, 3)) answer(value)
  wait(30_000)
  expect(screen.getByRole('timer').textContent).toBe('60 s')
  wait(60_000)
  screen.getByText('Numbers')
  screen.getByText('3 fast')
})

test('Endless adds time for right answers and takes it for wrong ones', () => {
  render(<App />)
  start('Endless')
  expect(screen.getByRole('timer').textContent).toBe('30 s')
  const first = answers('englishGermanRules', 'endless')[0]!
  const gain = String(first).length
  answer(first)
  screen.getByText(`+${gain} s`)
  wait(100)
  expect(screen.getByRole('timer').textContent).toBe(`${30 + gain} s`)
  answer(1)
  screen.getByText('−5 s')
  wait((24 + gain) * 1_000)
  screen.getByRole('timer')
  // Fewer than five seconds are left, so this ends the game, and Enter can't skip the result.
  answer(1)
  screen.getByRole('heading', { name: 'Endless' })
  click('Play again')
  screen.getByText('Accuracy')
})

test('an Enter pressed just as time runs out does not skip the result', () => {
  render(<App />)
  start('Time Attack')
  wait(90_000)
  click('Play again')
  screen.getByText('Accuracy')
  wait(1_000)
  click('Play again')
  expect(screen.getByRole('timer').textContent).toBe('90 s')
})

test('going home from a result returns to the start with the last mode ready', () => {
  render(<App />)
  start('Time Attack')
  wait(90_000)
  click('Back to home')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Time Attack' }))
})

test('shows the streak and speed bonus until a wrong answer', () => {
  const { container } = render(<App />)
  start('Practice')
  const [first, second] = answers('englishGermanRules')
  answer(first!)
  answer(second!)
  screen.getByText('×1.2')
  expect(container.querySelector('.speed-bonus > div')).not.toBeNull()
  answer(1)
  expect(screen.queryByText(/×/)).toBeNull()
  expect(container.querySelector('.speed-bonus > div')).toBeNull()
})

test('finds a language by typing part of its name', () => {
  render(<App />)
  click('Menu')
  fireEvent.click(screen.getByRole('button', { name: /^Number language/ }))
  fireEvent.change(screen.getByLabelText('Find a language'), { target: { value: 'deu' } })
  screen.getByRole('link', { name: /^Deutsch/ })
  expect(screen.queryByRole('button', { name: /^English/ })).toBeNull()
})

test('warns when the last 10 seconds start', () => {
  render(<App />)
  start('Time Attack')
  wait(79_000)
  expect(screen.queryByText('Last 10 s')).toBeNull()
  wait(1_000)
  screen.getByText('Last 10 s')
})

test('playing keeps the header, without what cannot change during a game', () => {
  render(<App />)
  screen.getByRole('link', { name: 'Stats' })
  screen.getByRole('button', { name: 'Menu' })
  start('Practice')
  for (const name of ['Quit', 'Turn sound off', /^Switch to/]) screen.getByRole('button', { name })
  expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull()
  // Only the logo is left. Following it ends the game, which counts because a number was answered.
  answer(answers('englishGermanRules')[0]!)
  fireEvent.click(screen.getByRole('link'))
  screen.getByRole('link', { name: 'Stats' })
  expect(window.location.pathname).toBe('/')
  expect(pastGames()).toMatchObject([{ marks: ['fast'], quit: true }])
})

test('the menu leads to the issue forms, the publisher and other pages, each with an icon', () => {
  render(<App />)
  expect(screen.queryByRole('link', { name: 'Report an issue' })).toBeNull()
  click('Menu')
  const leadsTo = (name: string) => screen.getByRole('link', { name }).getAttribute('href')
  expect(leadsTo('Report an issue')).toBe('https://github.com/squalrus/numdeco.de/issues/new/choose')
  expect([...document.querySelectorAll('.menu-list > li > *')].every((row) => row.querySelector('.icon'))).toBe(true)
  expect(leadsTo(`Squalrus Games © ${new Date().getFullYear()}`)).toBe('https://games.squalr.us')
  // Opening a page closes the menu.
  fireEvent.click(screen.getByRole('link', { name: 'About' }))
  screen.getByRole('heading', { name: 'About Num Decode' })
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('other addresses show About or a missing page', () => {
  window.history.replaceState(null, '', '/about')
  render(<App />)
  screen.getByRole('heading', { name: 'About Num Decode' })
  cleanup()
  window.history.replaceState(null, '', '/nowhere')
  render(<App />)
  screen.getByRole('heading', { name: 'fourhundredfour' })
  click('Back to home')
  expect(window.location.pathname).toBe('/')
  screen.getByRole('button', { name: 'Practice' })
})
