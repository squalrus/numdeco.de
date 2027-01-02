// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'

const KEPT = { theme: 'mint', sound: 'off' }
const SAVED = {
  ...KEPT,
  coins: '{"format":1,"coins":1234,"themes":["mint"],"sounds":[]}',
  dailyScores: '{"2026-12-05":700,"2026-12-06":800}',
  likedDays: '["2026-12-05"]',
  playerName: 'Anna',
  stars: JSON.stringify({ count: 12, at: Date.now() }),
  totals: '{"format":1,"counts":[2,1,0,0,0,0],"numbers":30,"ms":60000}',
  leftover: 'from an older version',
}

let reload: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')))
  reload = vi.spyOn(window.location, 'reload').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
})

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const save = (values: Record<string, string>) => {
  for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value)
}
const openDialog = () => {
  render(<App />)
  click('Menu')
  click('Saved data')
  return within(screen.getByRole('dialog', { name: 'Saved data' }))
}

test('lists what is saved, and leaves out what is not', () => {
  save(SAVED)
  const dialog = openDialog()
  const valueOf = (name: string) => dialog.getByText(name).nextElementSibling?.textContent
  expect(valueOf('Games, with their scores and bests')).toBe('3')
  expect(valueOf('Daily decks played')).toBe('2')
  expect(valueOf('Daily decks you like')).toBe('1')
  expect(valueOf('Coins')).toBe('1,234')
  expect(valueOf('Themes and sounds you bought')).toBe('1')
  expect(valueOf('Your name in lobbies')).toBe('Anna')
  expect(valueOf('Stars on GitHub')).toBe('12')
  expect(dialog.queryByText('The lobby you’re in')).toBeNull()
  expect(dialog.queryByText('Plays and likes not sent yet')).toBeNull()
})

test('clears everything but the theme and sound, after asking', () => {
  save(SAVED)
  sessionStorage.setItem('lobby', JSON.stringify({ code: 'k7pq', name: 'Anna', role: 'player', key: 'key' }))
  const dialog = openDialog()
  dialog.getByText('K7PQ')
  click('Clear saved data')
  dialog.getByText(/You also lose the themes and sounds you bought/)
  expect({ ...localStorage }).toEqual(SAVED)
  click('Clear')
  expect({ ...localStorage }).toEqual(KEPT)
  expect(sessionStorage.getItem('lobby')).toBeNull()
  expect(reload).toHaveBeenCalledOnce()
})

test('cancelling clears nothing, and gives the focus back', () => {
  save(SAVED)
  openDialog()
  click('Clear saved data')
  expect(document.activeElement?.textContent).toBe('Cancel')
  click('Cancel')
  expect(document.activeElement?.textContent).toBe('Clear saved data')
  expect({ ...localStorage }).toEqual(SAVED)
  expect(reload).not.toHaveBeenCalled()
})

test('has nothing to clear for a new player', () => {
  const dialog = openDialog()
  dialog.getByText('Nothing is saved yet.')
  expect(dialog.queryByRole('button', { name: 'Clear saved data' })).toBeNull()
})
