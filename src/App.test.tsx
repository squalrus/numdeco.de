// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from './App'

afterEach(() => {
  cleanup()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

const ENGLISH = 'sixhundredfiftyfourthousandthreehundredtwentyone'
const GERMAN = 'sechshundertvierundfünfzigtausenddreihunderteinundzwanzig'
const select = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Number language' })

test('starts in English and remembers another choice', () => {
  render(<App />)
  screen.getByText(ENGLISH)
  fireEvent.change(select(), { target: { value: 'german' } })
  expect(screen.getByText(GERMAN).lang).toBe('de')

  cleanup()
  render(<App />)
  screen.getByText(GERMAN)
})

test('falls back to English when the saved choice is unknown', () => {
  localStorage.setItem('ruleset', 'toString')
  render(<App />)
  screen.getByText(ENGLISH)
})

test('switches theme and remembers it', () => {
  localStorage.setItem('theme', 'light')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('theme')).toBe('dark')

  cleanup()
  render(<App />)
  screen.getByRole('button', { name: 'Switch to light mode' })
})

test('typing right after choosing a language goes to the answer', () => {
  render(<App />)
  select().focus()
  fireEvent.change(select(), { target: { value: 'german' } })
  for (const key of '654321') fireEvent.keyDown(document.activeElement!, { key })
  fireEvent.keyDown(document.activeElement!, { key: 'Enter' })
  screen.getByText('Correct')
})
