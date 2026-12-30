// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { DigitEntry } from './DigitEntry'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
})

function setup() {
  const onSubmit = vi.fn()
  render(
    <>
      <a href="#about">About</a>
      <DigitEntry onSubmit={onSubmit} />
    </>,
  )
  return onSubmit
}

const digits = () => screen.getByLabelText('Your answer').textContent
const type = (...keys: string[]) => keys.forEach((key) => fireEvent.keyDown(document.body, { key }))
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

test('types digits without separators and submits them', () => {
  const onSubmit = setup()
  type('6', '5', '4', '3', '2', '1')
  expect(digits()).toBe('654321')
  type('Enter')
  expect(onSubmit.mock.calls).toEqual([['654321']])
  expect(digits()).toBe('')
})

test.each(['Escape', 'Backspace'])('%s clears every digit', (key) => {
  const onSubmit = setup()
  type('1', '2', '3', key)
  expect(digits()).toBe('')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('works from the on-screen keypad', () => {
  const onSubmit = setup()
  tap('9')
  tap('Clear')
  tap('4')
  tap('0')
  tap('Enter')
  expect(onSubmit.mock.calls).toEqual([['40']])
})

test('a touch counts when it starts, even if it slides or overlaps with another', () => {
  const onSubmit = setup()
  const touch = (name: string) =>
    fireEvent.pointerDown(screen.getByRole('button', { name }), { pointerType: 'touch' })
  // Neither is followed by a click.
  touch('4')
  touch('6')
  expect(digits()).toBe('46')
  // The click that would follow is prevented, also once the keypad is gone.
  const key = screen.getByRole('button', { name: '6' })
  expect(fireEvent.touchEnd(key)).toBe(false)
  touch('Enter')
  expect(onSubmit.mock.calls).toEqual([['46']])
  cleanup()
  expect(fireEvent.touchEnd(key)).toBe(false)
})

test('only touches vibrate, and not while sound is off', () => {
  const vibrate = vi.fn()
  vi.stubGlobal('navigator', Object.create(navigator, { vibrate: { value: vibrate } }))
  setup()
  const touch = () => fireEvent.pointerDown(screen.getByRole('button', { name: '4' }), { pointerType: 'touch' })
  touch()
  expect(vibrate).toHaveBeenCalledTimes(1)
  tap('4')
  type('4')
  localStorage.setItem('sound', 'off')
  touch()
  expect(vibrate).toHaveBeenCalledTimes(1)
  expect(digits()).toBe('4444')
})

test('a mouse press counts once', () => {
  setup()
  const key = screen.getByRole('button', { name: '5' })
  fireEvent.pointerDown(key, { pointerType: 'mouse' })
  fireEvent.click(key)
  expect(digits()).toBe('5')
})

test('ignores an empty submit, held keys, shortcuts and other keys', () => {
  const onSubmit = setup()
  type('Enter', 'a', '.', 'Tab')
  fireEvent.keyDown(document.body, { key: '1', repeat: true })
  fireEvent.keyDown(document.body, { key: '1', ctrlKey: true })
  expect(digits()).toBe('')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('stops at 12 digits', () => {
  setup()
  type(...'1234567890123')
  expect(digits()).toBe('123456789012')
})

test('Enter submits once when a keypad button has focus', () => {
  const onSubmit = setup()
  type('7')
  const notCancelled = fireEvent.keyDown(screen.getByRole('button', { name: '5' }), { key: 'Enter' })
  expect(notCancelled).toBe(false)
  expect(onSubmit.mock.calls).toEqual([['7']])
})

test('leaves Enter alone on other controls', () => {
  const onSubmit = setup()
  type('7')
  fireEvent.keyDown(screen.getByRole('link', { name: 'About' }), { key: 'Enter' })
  expect(onSubmit).not.toHaveBeenCalled()
  expect(digits()).toBe('7')
})

test('highlights on-screen keys while their keyboard keys are held', () => {
  setup()
  const pressed = () =>
    screen.getAllByRole('button').filter((b) => b.className === 'pressed').map((b) => b.textContent)
  const send = (type: 'keyDown' | 'keyUp', key: string, code: string) =>
    fireEvent[type](document.body, { key, code })

  send('keyDown', '1', 'Digit1')
  send('keyDown', '2', 'Numpad2')
  expect(pressed()).toEqual(['1', '2'])
  // Matched by physical key: Shift can change what the key reports on release.
  send('keyUp', '!', 'Digit1')
  expect(pressed()).toEqual(['2'])
  send('keyUp', '2', 'Numpad2')
  send('keyDown', 'Backspace', 'Backspace')
  expect(pressed()).toEqual(['Clear'])
  fireEvent.blur(window)
  expect(pressed()).toEqual([])
})
