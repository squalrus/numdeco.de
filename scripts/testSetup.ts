import { vi } from 'vitest'

// Games start at once. src/game/getReady.test.tsx tests the countdown itself.
vi.mock('../src/game/getReadyMs.ts', () => ({ GET_READY_MS: 0 }))

// Tests must not depend on the network. The footer hides the star count when a request fails.
globalThis.fetch = () => Promise.reject(new Error('No network in tests'))

// happy-dom goes back by loading the page again. Browsers only tell the app, which this imitates,
// except that browsers do it a moment later.
if (typeof window !== 'undefined') {
  const { history } = window
  const push = history.pushState.bind(history)
  const replace = history.replaceState.bind(history)
  const here = () => ({ state: history.state as unknown, address: window.location.pathname + window.location.search })
  let entries = [here()]
  let index = 0
  const move = (steps: number) => {
    const entry = entries[index + steps]
    if (!entry) return
    index += steps
    replace(entry.state, '', entry.address)
    window.dispatchEvent(new PopStateEvent('popstate', { state: entry.state }))
  }
  history.pushState = (state, unused, url) => {
    push(state, unused, url)
    entries = [...entries.slice(0, ++index), here()]
  }
  history.replaceState = (state, unused, url) => {
    replace(state, unused, url)
    entries[index] = here()
  }
  history.back = () => move(-1)
  history.forward = () => move(1)
}
