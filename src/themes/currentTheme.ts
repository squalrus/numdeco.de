import { useSyncExternalStore } from 'react'
import { onSettingChange } from '../settings/onSettingChange'
import { readSetting, saveSetting } from '../settings/storage'
import { isThemeId, type ThemeId } from './themes'

// index.html reads the same key to set the theme before the page first draws.
export const THEME_KEY = 'theme'

function currentTheme(): ThemeId {
  // The page's own comes first, because browsers can block storage.
  const chosen = document.documentElement.dataset.theme ?? readSetting(THEME_KEY)
  if (isThemeId(chosen)) return chosen
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function chooseTheme(id: ThemeId): void {
  previewTheme(id)
  saveSetting(THEME_KEY, id)
}

/** Shows a theme until the page is loaded again, without saving it. */
export function previewTheme(id: ThemeId): void {
  const root = document.documentElement
  root.dataset.theme = id
  // The phone's bars around the page follow, also in the installed app. index.html sets them for a saved theme.
  const colour = getComputedStyle(root).backgroundColor
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = colour
}

export const useTheme = () => useSyncExternalStore(onSettingChange, currentTheme)
