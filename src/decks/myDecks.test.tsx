// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import type { RulesetId } from '../numbers/numberToWords'
import { deckLink, readLink } from '../share/links'
import { MAX_PICKED, type PickedDeck } from './deck'
import { deckId } from './ids'
import { builtChallenges, myDecks, saveMyDeck } from './myDecks'
import { parseNumber } from './TypeNumber'

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  writeText.mockReset().mockResolvedValue()
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const open = (address: string) => {
  cleanup()
  window.history.replaceState(null, '', address)
  render(<App />)
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const type = (value: number) => {
  for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
}
const picked = (values: number[], rulesetId: RulesetId = 'englishGermanRules'): PickedDeck => ({
  kind: 'picked',
  challenges: values.map((value) => ({ value, rulesetId })),
})
const saved = () => myDecks().map((mine) => [mine.name, ...builtChallenges(mine).map(({ value }) => value)])
const build = (name: string, deck: PickedDeck) => saveMyDeck({ key: 1, name, deck, modeId: 'practice' })
const openMine = (name: RegExp) => {
  open('/my-decks')
  click(name)
}
test('a full deck takes no more numbers', () => {
  build('Full', picked(Array(MAX_PICKED).fill(21)))
  openMine(/^Full/)
  screen.getByText(/^This deck is full/)
  expect(screen.queryByLabelText('Add a number')).toBeNull()
})

test('a deck can be renamed, reordered, shared and played', async () => {
  build('Mine', picked([21, 342, 5]))
  open('/')
  fireEvent.click(screen.getByRole('link', { name: 'Decks' }))
  fireEvent.click(screen.getByRole('link', { name: 'My decks' }))
  click('Mine 3 numbers')
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Hard ones' } })
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: '  ' } })
  click('Move 5 up')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move 5 up' }))
  click('Move 5 up')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move 5 down' }))
  click('Remove 21')
  expect(saved()).toEqual([['Hard ones', 5, 342]])

  await act(async () => click('Share this deck'))
  const [title, count, link] = writeText.mock.calls[0]![0].split('\n')
  expect([title, count]).toEqual(['Num Decode · Hand-picked deck', 'Practice · 2 numbers · English'])
  expect(readLink(new URL(link!).pathname, '')).toEqual({ deck: picked([5, 342]), modeId: 'practice' })

  click('Play')
  type(5)
  type(342)
  screen.getByText('2 fast')
})

const typeIn = (text: string) => {
  fireEvent.change(screen.getByLabelText('Add a number'), { target: { value: text } })
  click('Add')
}

test('a deck can be built by typing numbers', () => {
  open('/')
  fireEvent.click(screen.getByRole('link', { name: 'Decks' }))
  fireEvent.click(screen.getByRole('link', { name: 'My decks' }))
  click('New deck')
  expect(screen.queryByRole('button', { name: 'Play' })).toBeNull()
  fireEvent.change(screen.getByLabelText('Add a number'), { target: { value: '100010' } })
  screen.getByText('onehundredthousandten')
  click('Add')
  typeIn('2,000,021')
  typeIn('100010')
  screen.getByText('This number is already in the deck.')
  typeIn('12x')
  screen.getByText(/^Type it in digits/)
  expect(saved()).toEqual([['My deck 1', 100_010, 2_000_021]])
  // The address follows the numbers, so copying it always shares the deck as it is.
  expect(window.location.pathname).toBe(deckLink('', picked([100_010, 2_000_021]), 'practice', 0))
  // Taking out every number leaves the screen open for more.
  click('Remove 100010')
  click('Remove 2000021')
  expect(saved()).toEqual([])
  expect(window.location.pathname).toBe('/my-decks/new')
  typeIn('0')
  expect(saved()).toEqual([['My deck 1', 0]])
})

test.each([
  ['007', 7], ['100.010', 100_010], ['1 000 000', 1_000_000], ['999999999999', 999_999_999_999],
  ['1000000000000', undefined], ['1.5', undefined], ['-5', undefined], ['1e3', undefined], ['', undefined],
])('reads %j as %s', (text, value) => {
  expect(parseNumber(text)).toBe(value)
})

test('decks saved from others in an older version are left out', () => {
  const id = deckId(picked([21]), 'practice')
  localStorage.setItem('myDecks', JSON.stringify({ format: 1, decks: [[1, 'From Ana', id], [2, 'Mine', id, 1]] }))
  expect(saved()).toEqual([['Mine', 21]])
})

test('the address of a deck you built is its link: you get to change it, and others get to play it', () => {
  build('Mine', picked([21, 342]))
  const link = deckLink('', picked([21, 342]), 'practice', 0)
  open('/my-decks')
  click(/^Mine/)
  expect(window.location.pathname).toBe(link)
  // Also when pasted into a new tab.
  open(link)
  click('Remove 21')
  expect(window.location.pathname).toBe(deckLink('', picked([342]), 'practice', 0))
  expect(saved()).toEqual([['Mine', 342]])
  // A link sent before the change keeps the numbers it had, and is no longer your deck.
  open(link)
  screen.getByText('A deck made for you')
  // A friend's score to beat comes before changing it.
  open(deckLink('', picked([342]), 'practice', 50))
  screen.getByText('You’ve been challenged')
})

test('of two decks with the same numbers, the chosen one opens', () => {
  build('One', picked([21]))
  saveMyDeck({ key: 2, name: 'Two', deck: picked([21]), modeId: 'practice' })
  openMine(/^Two/)
  screen.getByRole('heading', { name: 'Two' })
  act(() => window.history.back())
  click(/^One/)
  screen.getByRole('heading', { name: 'One' })
})

test('the list has every deck, newest first, and a deck leads back to it', () => {
  build('Old', picked([21]))
  saveMyDeck({ key: 2, name: 'New', deck: picked([7, 8]), modeId: 'practice' })
  open('/')
  fireEvent.click(screen.getByRole('link', { name: 'Decks' }))
  fireEvent.click(screen.getByRole('link', { name: 'My decks' }))
  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'New 2 numbers',
    'Old 1 number',
  ])
  click(/^Old/)
  click('Back')
  expect(window.location.pathname).toBe('/my-decks')
})

test('deleting asks first, and a German deck opens in German', () => {
  build('Zahlen', picked([21], 'german'))
  open('/')
  fireEvent.click(screen.getByRole('link', { name: 'Decks' }))
  fireEvent.click(screen.getByRole('link', { name: 'My decks' }))
  click('Zahlen 1 number')
  expect(window.location.pathname).toBe(deckLink('', picked([21], 'german'), 'practice', 0))
  click('Deck löschen')
  expect(saved()).toHaveLength(1)
  click('Wirklich? Noch mal drücken')
  expect(saved()).toEqual([])
  screen.getByText(/^Ein Deck ist eine Liste/)
})

test.each(['nonsense', 'null', '[]', '{"format":1,"decks":[1,["a","b","c"],[1,"x","nope"]]}'])(
  'survives saved decks of %s',
  (value) => {
    localStorage.setItem('myDecks', value)
    expect(myDecks()).toEqual([])
    build('New', picked([7]))
    expect(saved()).toEqual([['New', 7]])
  },
)
