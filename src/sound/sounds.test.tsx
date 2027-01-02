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
/** When each tone that hasn't been let go would end, in seconds. Newest last. */
let ends: number[] = []
let now = 0
const close = vi.fn(() => Promise.resolve())

class FakeNode {
  gain = { setValueAtTime() {}, linearRampToValueAtTime() {} }
  frequency = { setValueAtTime() {}, exponentialRampToValueAtTime() {} }
  connect = (next: unknown) => next
  stop() {}
}

beforeEach(() => {
  played = []
  ends = []
  now = 0
  close.mockClear()
  vi.stubGlobal('AudioContext', class { get currentTime() { return now }; state = 'running'; close = close })
  vi.stubGlobal('GainNode', FakeNode)
  vi.stubGlobal(
    'OscillatorNode',
    class extends FakeNode {
      constructor(_: unknown, readonly options: { frequency: number }) {
        super()
      }
      start() {
        this.index = played.push(this.options.frequency) - 1
      }
      index = 0
      stop = (at = 0) => void (ends[this.index] = at)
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

test('a key of a phone sounds until it’s let go, but any tap can be heard', () => {
  localStorage.setItem('sound', 'touchtone')
  render(<App />)
  click('Practice')
  click('Play')
  const button = screen.getByRole('button', { name: '5' })
  const holds = [
    { down: () => fireEvent.keyDown(document.body, { key: '5', code: 'Digit5' }), up: () => fireEvent.keyUp(document.body, { key: '5', code: 'Digit5' }) },
    ...['touch', 'mouse'].map((pointerType) => ({
      down: () => fireEvent.pointerDown(button, { pointerType, pointerId: 7, button: 0 }),
      up: () => fireEvent.pointerUp(button, { pointerType, pointerId: 7 }),
    })),
    // The window loses the focus, and never hears that the key was let go.
    { down: () => fireEvent.keyDown(document.body, { key: '5', code: 'Digit5' }), up: () => fireEvent.blur(window) },
  ]
  const hold = ({ down, up }: (typeof holds)[number], seconds: number) => {
    played = []
    ends = []
    now = 100
    down()
    expect(played).toEqual([770, 1336])
    now += seconds
    up()
    return ends.map((end) => Math.floor((end - 100) * 10 + 0.01) / 10)
  }
  for (const way of holds) {
    expect(hold(way, 2)).toEqual([2, 2])
    expect(hold(way, 0.03)).toEqual([0.1, 0.1])
  }
  // The click after a mouse press types the digit, without another sound.
  played = []
  fireEvent.click(button)
  expect(played).toEqual([])
  // The next key ends the one before.
  now = 200
  ends = []
  played = []
  fireEvent.keyDown(document.body, { key: '1', code: 'Digit1' })
  now = 201
  fireEvent.keyDown(document.body, { key: '2', code: 'Digit2' })
  expect(ends.slice(0, 2).every((end) => end < 201.1)).toBe(true)
  // So does leaving the game.
  now = 202
  click('Quit')
  expect(ends.every((end) => end < 202.1)).toBe(true)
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
