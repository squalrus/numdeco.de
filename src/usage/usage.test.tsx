// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt } from '../decks/deck'
import { parseDeckId } from '../decks/ids'
import { parseUsage } from './events'

const setUrl = (url: string) =>
  (window as unknown as { happyDOM: { setURL: (url: string) => void } }).happyDOM.setURL(url)
const home = window.location.href
let counted: unknown[] = []
/** The same, but never emptied halfway through a test. */
let everything: unknown[] = []

beforeEach(() => {
  counted = []
  everything = []
  vi.useFakeTimers({ toFake: ['performance', 'setInterval', 'clearInterval'] })
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
    if (url.endsWith('/usage')) {
      const event: unknown = JSON.parse(init!.body as string)
      counted.push(event)
      everything.push(event)
    }
    return Promise.reject(new Error('No network in tests'))
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
  setUrl(home)
  window.history.replaceState(null, '', '/')
  // The server has to accept whatever the site sends, with nothing left over.
  expect(everything.map(parseUsage)).toEqual(everything)
})

const open = (url: string) => {
  setUrl(url)
  window.history.replaceState(null, '', new URL(url).pathname)
  render(<App />)
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const type = (digits: string | number) => {
  for (const key of [...String(digits), 'Enter']) fireEvent.keyDown(document.activeElement ?? document.body, { key })
}
const game = { game: 'practice', ruleset: 'englishGermanRules', play: 'first' }

test('counts visits and a finished game once each, then a new one that is quit', () => {
  open('https://numdeco.de/')
  click('Practice')
  click('Play')
  const { deck } = parseDeckId(window.location.pathname.split('/').at(-1)!)!
  for (let i = 0; i < 10; i++) type(challengeAt(deck, i)!.value)
  expect(counted).toEqual([
    { event: 'visit', page: 'start', language: 'en' },
    { event: 'visit', page: 'practice', language: 'en' },
    { event: 'gameStarted', ...game },
    { event: 'gameFinished', ...game },
  ])
  counted = []
  // The button ignores the first moment, so a held key can't press it.
  act(() => vi.advanceTimersByTime(1_000))
  click('Play again')
  type(1)
  act(() => void window.dispatchEvent(new Event('pagehide')))
  expect(counted).toEqual([
    { event: 'gameStarted', ...game },
    { event: 'gameQuit', ...game },
  ])
})

test('a game quit before its first answer is only cancelled', () => {
  open('https://numdeco.de/daily')
  click('Play today')
  click('Play')
  click('Quit')
  expect(counted.map((sent) => (sent as { event: string }).event).filter((event) => event !== 'visit')).toEqual(['gameStarted', 'gameCancelled'])
  expect(localStorage.getItem('results')).toBeNull()
  expect(localStorage.getItem('history')).toBeNull()
  // A wrong answer is enough to make it count.
  click('Play')
  type(1)
  click('Quit')
  expect(counted.filter((sent) => (sent as { event: string }).event === 'gameQuit')).toHaveLength(1)
  expect(localStorage.getItem('results')).not.toBeNull()
})

test('tells daily decks, replays and friends’ links apart, without their IDs', () => {
  open('https://numdeco.de/d/wrb1-w7v9')
  expect(counted).toEqual([{ event: 'visit', page: 'deck', language: 'en' }])
  cleanup()
  counted = []
  open('https://numdeco.de/daily')
  click('Play today')
  click('Play')
  type(1)
  click('Quit')
  counted = []
  fireEvent.click(screen.getByRole('button', { name: /^(Play|Replay).*for fun/ }))
  expect(counted).toContainEqual({ event: 'gameStarted', ...game, game: 'daily', play: 'replay' })
})

test('counts opening How it works', () => {
  open('https://numdeco.de/')
  click('How it works')
  expect(counted).toContainEqual({ event: 'introOpened' })
  expect(counted).not.toContainEqual({ event: 'introFinished' })
})

test('counts nothing on previews', () => {
  open('https://deploy-preview-1--numdecode.netlify.app/')
  click('Practice')
  expect(counted).toEqual([])
})
