// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SecondsToStart } from '../game/GetReady'

/** The pitch of every tone played, in order. */
let played: number[] = []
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
