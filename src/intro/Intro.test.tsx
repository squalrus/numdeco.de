// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { EXAMPLE, SLIDES, TRY_OUT, WORDS } from './slides'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  // happy-dom may not have animations, and they don't matter here.
  Element.prototype.animate = vi.fn<Element['animate']>()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
})

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const answer = (digits: number) => {
  for (const key of [...String(digits), 'Enter']) fireEvent.keyDown(document.body, { key })
}
/** Plays the current slide to its last frame. */
const finishSlide = () => {
  for (let i = 0; i < 20; i++) act(() => vi.advanceTimersByTime(2_000))
}

test('the example follows the real rules', () => {
  const lastWords = (slide: number) =>
    SLIDES[slide]!.frames!.at(-1)!.words.map((id) => WORDS[id].text).join('')
  expect(lastWords(2)).toBe(numberToWords(EXAMPLE, RULESETS.englishStandard))
  expect(lastWords(3)).toBe(numberToWords(EXAMPLE, RULESETS.englishGermanRules))
  expect(SLIDES.at(-1)!.frames!.at(-1)!.digits).toBe(String(EXAMPLE))
})

test('plays from the first slide to a practice game', () => {
  render(<App />)
  click('How it works')
  screen.getByText('siebenundvierzigtausendfünfhundertdreiundachtzig')
  click('Next')
  screen.getByText('forty-seven thousand five hundred eighty-three')
  click('Next')
  finishSlide()
  screen.getByText('fortyseventhousandfivehundredeightythree')
  click('Next')
  finishSlide()
  screen.getByText('sevenandfortythousandfivehundredthreeandeighty')
  click('Next')
  expect(screen.queryByText('47583')).toBeNull()
  finishSlide()
  screen.getByText('47583')
  click('Try it')

  answer(1)
  screen.getByText('Try again')
  for (const { value } of TRY_OUT) answer(value)
  screen.getByText('You’ve got it!')
  click('Practice')
  screen.getByText('1 / 10')
  click('Quit')
  screen.getByRole('button', { name: 'How it works' })
})

test('Back steps through the slides and out to the start', () => {
  render(<App />)
  click('How it works')
  click('Next')
  click('Back')
  screen.getByText('This is a number')
  click('Back')
  screen.getByRole('button', { name: 'Practice' })
})
