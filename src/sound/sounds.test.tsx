// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt } from '../decks/deck'
import { parseDeckId } from '../decks/ids'
import { playDemo } from './sounds'
import { SOUND_STYLES } from './soundStyles'

/** The pitch of every tone played, in order. */
let played: number[] = []
const close = vi.fn(() => Promise.resolve())

class FakeNode {
  gain = { setValueAtTime() {}, linearRampToValueAtTime() {} }
  frequency = { setValueAtTime() {}, exponentialRampToValueAtTime() {} }
  connect = (next: unknown) => next
  stop() {}
}

beforeEach(() => {
  played = []
  close.mockClear()
  vi.stubGlobal('AudioContext', class { currentTime = 0; state = 'running'; close = close })
  vi.stubGlobal('GainNode', FakeNode)
  vi.stubGlobal(
    'OscillatorNode',
    class extends FakeNode {
      constructor(_: unknown, readonly options: { frequency: number }) {
        super()
      }
      start() {
        played.push(this.options.frequency)
      }
    },
  )
})

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
  vi.unstubAllGlobals()
  localStorage.clear()
})

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const press = (...keys: string[]) => {
  played = []
  for (const key of keys) fireEvent.keyDown(document.body, { key })
  return played
}
const values = () => {
  // A game is played at its deck's address.
  const { deck } = parseDeckId(window.location.pathname.replace('/d/', ''))!
  return Array.from({ length: 10 }, (_, i) => [...String(challengeAt(deck, i)!.value), 'Enter'])
}

test('keys, answers and the end of a game each have a sound', () => {
  render(<App />)
  click('Practice')
  click('Play')
  const [first, ...rest] = values()
  expect(press('1')).toEqual([520])
  expect(press('Enter')).toEqual([160])
  // Enter without digits does nothing, so it's silent.
  expect(press('Enter')).toEqual([])
  expect(press(...first!).slice(-2)).toEqual([660, 990])
  // A second right answer in a row is heard too.
  expect(press(...rest[0]!).slice(-2)).toEqual([660, 990])
  for (const keys of rest.slice(1)) press(...keys)
  expect(played.slice(-3)).toEqual([523, 659, 784])
})

test('a sound can be heard before it’s bought, then chosen like on and off', () => {
  localStorage.setItem('coins', '{"format":1,"coins":5,"themes":[],"sounds":[]}')
  localStorage.setItem('sound', 'off')
  render(<App />)
  click('Store: 5 coins')
  click('Listen to Synth')
  expect(played).toEqual([330])
  click('Synth: 40 coins')
  expect(localStorage.getItem('sound')).toBe('off')
  played = []
  click('Marimba: 5 coins')
  expect(played).toEqual([392])
  expect(localStorage.getItem('sound')).toBe('marimba')
  click('Marimba: Yours')
  click('Close')

  click('Choose a sound')
  const names = [...document.querySelectorAll('dialog[open] .tile b')].map(({ textContent }) => textContent)
  expect(names).toEqual(['Off', 'On', 'Marimba'])
  played = []
  click('Off')
  expect(played).toEqual([])
  expect(localStorage.getItem('sound')).toBe('off')
  click('Choose a sound')
  click('Marimba')
  expect(played).toEqual([392])
  expect(document.querySelector('dialog[open]')).toBeNull()
})

test('every sound plays one tone as a preview, except the phone, whose keys have two', () => {
  for (const style of SOUND_STYLES) {
    played = []
    playDemo(style)
    expect(played, style).toHaveLength(style === 'touchtone' ? 2 : 1)
  }
})

test('with Touchtone, each key plays the tones of a real phone', () => {
  localStorage.setItem('sound', 'touchtone')
  render(<App />)
  click('Practice')
  click('Play')
  const row = (...keys: string[]) => keys.map((key) => [...press(key)])
  expect(row('1', '2', '3')).toEqual([[697, 1209], [697, 1336], [697, 1477]])
  expect(row('4', '5', '6')).toEqual([[770, 1209], [770, 1336], [770, 1477]])
  expect(row('7', '8', '9')).toEqual([[852, 1209], [852, 1336], [852, 1477]])
  // Clear is where the star is.
  expect(row('Escape', '0')).toEqual([[941, 1209], [941, 1336]])
  // Busy.
  expect(press('Enter')).toEqual([480, 620, 480, 620])
})

test('whoever had Toot has Fantasy instead', () => {
  localStorage.setItem('coins', '{"format":1,"coins":0,"themes":[],"sounds":["toot"]}')
  localStorage.setItem('sound', 'toot')
  render(<App />)
  click('Choose a sound')
  expect(screen.getByRole('button', { current: true, name: 'Fantasy' }).className).toBe('tile')
})

test('turning sound off is remembered', () => {
  render(<App />)
  click('Practice')
  click('Play')
  press('1')
  click('Turn sound off')
  // Also ends a long sound that's still playing.
  expect(close).toHaveBeenCalledOnce()
  expect(press('1')).toEqual([])
  cleanup()
  render(<App />)
  click('Play')
  expect(press('1')).toEqual([])
  click('Turn sound on')
  expect(press('1')).toEqual([520])
})
