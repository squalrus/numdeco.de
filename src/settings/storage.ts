const listeners = new Set<() => void>()

/** Browsers can block storage, for example in private windows. The game still works without it. */
export function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveSetting(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The choice lasts until the page is closed.
  }
  for (const listener of listeners) listener()
}

export function removeSetting(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Then there is nothing saved either.
  }
}

/** Calls the listener after anything is saved on this page. The server's types include this file, so it can't use the window. */
export function onSave(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
