import { useEffect, useEffectEvent, useState } from 'react'

/** What the browser keeps with an entry in its history, besides the address. It survives a reload. */
export interface EntryState {
  /** The entry before this one, if the app added this one. */
  from?: string
  /** Whether the player opened this deck here, instead of following a friend's link. */
  opened?: boolean
  /** Set while How it works covers the page. */
  introStep?: number
  /** How many days the Daily page shows, so going back leads to the same place in it. */
  daysShown?: number
}

export interface Entry {
  path: string
  search: string
  state: EntryState
}

/**
 * Follows the browser's address, so Back, Forward and reload work. The address decides which
 * screen shows. onLeave runs whenever the player moves to another entry.
 */
export function useNavigation(onLeave: () => void) {
  const [entry, setEntry] = useState(currentEntry)

  const onMove = useEffectEvent(() => {
    onLeave()
    setEntry(currentEntry())
  })
  useEffect(() => {
    const move = () => onMove()
    window.addEventListener('popstate', move)
    return () => window.removeEventListener('popstate', move)
  }, [])

  function go(address: string, state: EntryState = {}) {
    onLeave()
    window.history.pushState({ ...state, from: nameOf(entry) }, '', address)
    setEntry(currentEntry())
    window.scrollTo(0, 0)
  }

  /** Changes the current entry without leaving it. */
  function replace(address: string, state: EntryState = entry.state) {
    window.history.replaceState(state, '', address)
    setEntry(currentEntry())
  }

  /** Goes to an address, by going back if the player just came from there. That keeps the history short. */
  function leaveTo(address: string) {
    if (nameOf(entry) === address) onLeave()
    else if (entry.state.from === address) window.history.back()
    else go(address)
  }

  return { entry, go, replace, leaveTo }
}

export function addressOf({ path, search }: Entry): string {
  return path + search
}

/** The intro has the same address as the page it covers, so this tells them apart. */
function nameOf(entry: Entry): string {
  return addressOf(entry) + (entry.state.introStep === undefined ? '' : '#intro')
}

function currentEntry(): Entry {
  const { pathname, search } = window.location
  const state: unknown = window.history.state
  return { path: pathname, search, state: typeof state === 'object' && state !== null ? state : {} }
}
