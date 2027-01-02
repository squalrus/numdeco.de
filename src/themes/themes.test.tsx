// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from '../App'
import { challengeAt, generateDeck } from '../decks/deck'
import { quitGame, startGame, submitAnswer } from '../game/game'
import { MODES } from '../game/modes'
import { addToHistory } from '../results/history'
import { deckLink } from '../share/links'
import { coloursIn, STYLESHEETS } from '../style/readCss'
import { buy, earnCoin, readPurse } from '../store/coins'
import { THEME_GROUPS, THEME_IDS, THEME_PRICES } from './themes'

afterEach(() => {
  cleanup()
  localStorage.clear()
  delete document.documentElement.dataset.theme
  window.history.replaceState(null, '', '/')
})

const DECK = generateDeck({ ...MODES.practice.settings, rulesetId: 'german' }, 5)
const finished = () => submitAnswer(startGame(DECK, { rounds: 1 }, 0), String(challengeAt(DECK, 0)!.value), 1_000)
const earn = (coins: number) => {
  for (let i = 0; i < coins; i++) earnCoin()
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const theme = () => document.documentElement.dataset.theme
const key = (key: string) => fireEvent.keyDown(document.activeElement ?? document.body, { key })

/** Starts the waiting deck, whose numbers are all 21, and answers some of them. */
function play(answers: number) {
  click(/^Play/)
  for (let i = 0; i < answers; i++) for (const digit of [...'21', 'Enter']) key(digit)
}

test('a finished game earns one coin, and a game that was quit none', () => {
  const challenge = { value: 21, rulesetId: 'englishGermanRules' } as const
  window.history.replaceState(null, '', deckLink('', { kind: 'picked', challenges: [challenge, challenge] }, 'practice', 0))
  render(<App />)
  play(1)
  click('Quit')
  expect(readPurse().coins).toBe(0)
  expect(screen.queryByRole('button', { name: /^Store/ })).toBeNull()
  play(2)
  screen.getByRole('button', { name: 'Store: 1 coin' })
  expect(readPurse()).toEqual({ coins: 1, themes: [], sounds: [] })
})

test('games finished before there were coins count, but not twice', () => {
  addToHistory(finished(), 'practice', false)
  addToHistory(quitGame(startGame(DECK, { rounds: 1 }, 0), 500), 'practice', false)
  expect(readPurse().coins).toBe(1)
  earnCoin()
  addToHistory(finished(), 'practice', true)
  expect(readPurse().coins).toBe(2)
})

test('a theme can be bought once, with enough coins', () => {
  earn(THEME_PRICES.mint - 1)
  expect(buy('mint')).toBe(false)
  earnCoin()
  expect(buy('mint')).toBe(true)
  expect(readPurse()).toEqual({ coins: 0, themes: ['mint'], sounds: [] })
  earn(THEME_PRICES.mint)
  expect(buy('mint')).toBe(false)
  expect(readPurse().coins).toBe(THEME_PRICES.mint)
})

test('damaged coins do no harm', () => {
  for (const saved of ['{', '{"format":1,"coins":-3,"themes":[]}', '{"format":1,"coins":"9","themes":[]}', '7']) {
    localStorage.setItem('coins', saved)
    expect(readPurse()).toEqual({ coins: 0, themes: [], sounds: [] })
  }
  localStorage.setItem('coins', '{"format":1,"coins":2,"themes":["mint","gone"]}')
  expect(readPurse()).toEqual({ coins: 2, themes: ['mint'], sounds: [] })
})

test('after the first purchase, the theme button offers every theme the player has', () => {
  localStorage.setItem('theme', 'light')
  earn(THEME_PRICES.mint + 1)
  render(<App />)
  click('Switch to dark mode')
  expect(theme()).toBe('dark')

  click(`Store: ${THEME_PRICES.mint + 1} coins`)
  const store = within(screen.getByRole('dialog', { name: 'Store' }))
  fireEvent.click(store.getByRole('button', { name: /^Sepia/ }))
  expect(readPurse().themes).toEqual([])
  fireEvent.click(store.getByRole('button', { name: /^Mint/ }))
  expect(theme()).toBe('mint')
  store.getByText('You have 1 coin.')
  store.getByRole('button', { name: /^Mint.*Yours/ })
  fireEvent.click(store.getByRole('button', { name: 'Close' }))

  click('Choose a theme')
  const picker = within(screen.getByRole('dialog', { name: 'Choose a theme' }))
  expect(picker.getAllByRole('listitem')).toHaveLength(3)
  expect(picker.getByRole('button', { current: true }).textContent).toBe('Mint')
  fireEvent.click(picker.getByRole('button', { name: 'Dark' }))
  expect(theme()).toBe('dark')
  expect(localStorage.getItem('theme')).toBe('dark')
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('the phone’s bars follow the chosen theme', () => {
  document.head.innerHTML = '<style>[data-theme="dark"] { background-color: #111110 }</style><meta name="theme-color" content="#f6f5f1">'
  localStorage.setItem('theme', 'light')
  render(<App />)
  click('Switch to dark mode')
  expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content).toMatch(/^(#111110|rgb\(17, 17, 16\))$/)
  document.head.innerHTML = ''
})

test('while the theme dialog is open, keys don’t reach the game', () => {
  localStorage.setItem('coins', '{"format":1,"coins":2,"themes":["mint"]}')
  window.history.replaceState(null, '', '/practice')
  render(<App />)
  click('Play')
  const answer = () => screen.getByLabelText('Your answer').textContent
  const empty = answer()
  click('Choose a theme')
  fireEvent.keyDown(document.body, { key: '7' })
  expect(answer()).toBe(empty)
  act(() => document.querySelector('dialog')!.close())
  fireEvent.keyDown(document.body, { key: '7' })
  expect(answer()).not.toBe(empty)
})

test.each(['light', 'dark'] as const)('the %s themes have that colour scheme, and get more expensive', (group) => {
  for (const id of THEME_GROUPS[group].slice(1)) {
    // Windows may check the file out with other line ends.
    expect(STYLESHEETS['themes/themes.css']).toMatch(new RegExp(`\\[data-theme='${id}'\\] \\{\\s+color-scheme: ${group};`))
  }
  const prices = THEME_GROUPS[group].map((id) => THEME_PRICES[id])
  expect(prices).toEqual([...prices].sort((a, b) => a - b))
})

/** The colours that a rule for this theme sets. */
function coloursOf(id: string): Record<string, string> {
  if (id === 'light' || id === 'dark') return Object.fromEntries(coloursIn('index.css').map((colour) => [colour.name, colour[id]]))
  const rule = STYLESHEETS['themes/themes.css']!.split(`:is(:root, .theme-tile)[data-theme='${id}'] {`)[1]!.split('}')[0]!
  return Object.fromEntries([...rule.matchAll(/--([\w-]+): (#\w+);/g)].map(([, name, value]) => [name, value]))
}

function luminance(hex: string): number {
  const full = hex.length === 4 ? hex.replace(/\w/g, '$&$&') : hex
  const [r, g, b] = [1, 3, 5].map((i) => {
    const part = parseInt(full.slice(i, i + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high! + 0.05) / (low! + 0.05)
}

test.each(THEME_IDS)('%s sets every colour, with enough contrast', (id) => {
  const colours = coloursOf(id)
  expect(Object.keys(colours)).toEqual(coloursIn('index.css').map(({ name }) => name))
  const tooLow: string[] = []
  const check = (names: string[], grounds: string[], least: number) => {
    for (const name of names) {
      for (const ground of grounds) {
        const found = contrast(colours[name]!, colours[ground]!)
        if (found < least) tooLow.push(`${name} on ${ground}: ${found.toFixed(2)}`)
      }
    }
  }
  check(['ink', 'quiet'], ['page', 'surface', 'key'], 4.5)
  check(['accent', 'warn', 'good', 'gold'], ['page', 'surface'], 4.5)
  check(['on-accent'], ['accent'], 4.5)
  check(['edge'], ['page', 'surface'], 3)
  expect(tooLow).toEqual([])
})

test('the tiles for light and dark show the site’s real colours', () => {
  for (const id of ['light', 'dark'] as const) {
    const rule = STYLESHEETS['themes/themes.css']!.split(`\n.theme-tile[data-theme='${id}'] {`)[1]!.split('}')[0]!
    const shown = Object.fromEntries([...rule.matchAll(/--([\w-]+): (#\w+);/g)].map(([, name, value]) => [name, value]))
    expect(Object.keys(shown)).toContain('accent')
    expect(coloursOf(id)).toMatchObject(shown)
  }
})
