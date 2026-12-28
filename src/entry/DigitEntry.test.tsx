// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { DigitEntry } from './DigitEntry'

afterEach(cleanup)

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
