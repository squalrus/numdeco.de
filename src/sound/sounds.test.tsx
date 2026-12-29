// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt } from '../decks/deck'
import { parseDeckId } from '../decks/ids'

/** The pitch of every tone played, in order. */
let played: number[] = []

class FakeNode {
  gain = { setValueAtTime() {}, linearRampToValueAtTime() {} }
  connect = (next: unknown) => next
  stop() {}
}

beforeEach(() => {
  played = []
  localStorage.setItem('introSeen', '1')
  vi.stubGlobal('AudioContext', class { currentTime = 0; state = 'running' })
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
  const id = screen.getByRole('button', { name: /^Deck ID/ }).textContent!.replace('Deck ', '')
  const { deck } = parseDeckId(id)!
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

test('turning sound off is remembered', () => {
  render(<App />)
  click('Practice')
  click('Play')
  click('Turn sound off')
  expect(press('1')).toEqual([])
  cleanup()
  render(<App />)
  click('Play')
  expect(press('1')).toEqual([])
  click('Turn sound on')
  expect(press('1')).toEqual([520])
})
