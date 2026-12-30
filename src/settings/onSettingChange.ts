import { onSave } from './storage'

/** Calls the listener after anything is saved, here or in another tab. Returns a function that stops it. */
export function onSettingChange(listener: () => void): () => void {
  const stop = onSave(listener)
  window.addEventListener('storage', listener)
  return () => {
    stop()
    window.removeEventListener('storage', listener)
  }
}
