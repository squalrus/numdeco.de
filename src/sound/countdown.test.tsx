// @vitest-environment happy-dom
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AfterCountdown, SecondsToStart } from '../game/GetReady'
import { generateDeck } from '../decks/deck'
import { MODES } from '../game/modes'
import { playSound } from './sounds'
import { SOUND_STYLES } from './soundStyles'

const DECK = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 5)

/** The pitch of every tone played, in order. */
let played: number[] = []
/** How long each of them lasts, in seconds. */
let lengths: number[] = []
let state = 'running'
let allowSound = () => {}

class FakeNode {
  gain = { setValueAtTime() {}, linearRampToValueAtTime() {} }
  frequency = { setValueAtTime() {}, exponentialRampToValueAtTime() {} }
  connect = (next: unknown) => next
  stop() {}
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance'] })
  played = []
  lengths = []
  state = 'running'
  vi.stubGlobal(
    'AudioContext',
    class {
      currentTime = 0
      get state() {
        return state
      }
      resume = () => new Promise<void>((resolve) => {
        const before = allowSound
        allowSound = () => {
          before()
          resolve()
        }
      })
      close = () => Promise.resolve()
    },
  )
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
      stop = (at = 0) => void lengths.push(at)
    },
  )
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
})

function countDown(from: number) {
  const { rerender } = render(<SecondsToStart seconds={from} />)
  // Drawn more than once a second, but heard once.
  for (let seconds = from; seconds >= 0; seconds--) {
    rerender(<SecondsToStart seconds={seconds} />)
    rerender(<SecondsToStart seconds={seconds} />)
    vi.advanceTimersByTime(1_000)
  }
}

test('3, 2 and 1 each have a sound, also in a longer countdown', () => {
  countDown(3)
  expect(played).toEqual([740, 740, 740])
  played = []
  countDown(4)
  expect(played).toEqual([740, 740, 740])
})

/** A game whose countdown has this long to go, drawn every half second until after it has started. */
function startIn(ms: number) {
  const game = { startsAt: performance.now() + ms, deck: DECK, modeId: 'practice' as const, children: 'The first number' }
  const { rerender } = render(<AfterCountdown {...game} />)
  for (let passed = 0; passed <= ms; passed += 500) {
    vi.advanceTimersByTime(500)
    rerender(<AfterCountdown {...game} />)
  }
  screen.getByText('The first number')
}

test('the first number has a sound of its own, once', () => {
  startIn(3_000)
  expect(played).toEqual([740, 740, 740, 1109])
})

test('a game without a countdown, such as after a reload, starts silently', () => {
  startIn(0)
  expect(played).toEqual([])
})

test.each(SOUND_STYLES)('%s: the start sounds longer than the seconds before it', (style) => {
  localStorage.setItem('sound', style)
  const lengthOf = (sound: 'count' | 'go') => {
    lengths = []
    playSound(sound)
    return Math.max(...lengths)
  }
  expect(lengthOf('go')).toBeGreaterThan(2 * lengthOf('count'))
})

test('the countdown is silent while sound is off', () => {
  localStorage.setItem('sound', 'off')
  countDown(3)
  expect(played).toEqual([])
})

test('sounds the browser held back don’t all play later', async () => {
  state = 'suspended'
  countDown(3)
  await act(async () => allowSound())
  expect(played).toEqual([])
  // One that is allowed right away is heard.
  render(<SecondsToStart seconds={3} />)
  await act(async () => allowSound())
  expect(played).toEqual([740])
})
