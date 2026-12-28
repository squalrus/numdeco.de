import { useState } from 'react'
import { readSetting, saveSetting } from './storage'

type Theme = 'light' | 'dark'

// index.html reads the same key to set the theme before the page first draws.
const THEME_KEY = 'theme'

function initialTheme(): Theme {
  const saved = readSetting(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(initialTheme)
  const next = theme === 'dark' ? 'light' : 'dark'

  function toggle() {
    document.documentElement.dataset.theme = next
    saveSetting(THEME_KEY, next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={toggle}
      // A mouse click must not take focus, or the next Enter would toggle again instead of submitting.
      onMouseDown={(event) => event.preventDefault()}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    </button>
  )
}
