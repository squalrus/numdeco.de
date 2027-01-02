/** Light themes with their prices in coins, in the order they're offered. The colours are in themes.css, and those of light and dark in index.css. */
const LIGHT_PRICES = {
  light: 0,
  mint: 5,
  grayscale: 10,
  sepia: 15,
  rose: 20,
  sunset: 25,
  vaporwave: 30,
  lime: 40,
  cyberpunk: 50,
} as const

/** Dark themes, whose prices rise on their own, so there's a cheap one of each kind. */
const DARK_PRICES = {
  dark: 0,
  ocean: 5,
  forest: 10,
  coffee: 15,
  amber: 20,
  outrun: 25,
  eighties: 30,
  neon: 40,
  darkwave: 50,
} as const

export const THEME_PRICES = { ...LIGHT_PRICES, ...DARK_PRICES }

export type ThemeId = keyof typeof THEME_PRICES

/** The themes in the groups they're shown in. */
export const THEME_GROUPS = {
  light: Object.keys(LIGHT_PRICES) as ThemeId[],
  dark: Object.keys(DARK_PRICES) as ThemeId[],
}

export const THEME_IDS: readonly ThemeId[] = [...THEME_GROUPS.light, ...THEME_GROUPS.dark]

export const isThemeId = (value: unknown): value is ThemeId => THEME_IDS.some((id) => id === value)
