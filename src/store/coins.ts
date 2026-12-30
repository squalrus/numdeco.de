import { useMemo, useSyncExternalStore } from 'react'
import { pastDuels, pastGames } from '../results/history'
import { onSettingChange } from '../settings/onSettingChange'
import { readSetting, saveSetting } from '../settings/storage'
import { isSoundChoice, SOUND_PRICES, type SoundChoice } from '../sound/soundStyles'
import { isThemeId, THEME_PRICES, type ThemeId } from '../themes/themes'

/** What a player has earned and not spent, and what they bought. What everyone has isn't listed. */
export interface Purse {
  coins: number
  themes: readonly ThemeId[]
  sounds: readonly SoundChoice[]
}

type Item = ThemeId | SoundChoice

const COINS_KEY = 'coins'
/** Raise this when the saved shape changes. */
const FORMAT = 1

export const priceOf = (id: Item): number => (isThemeId(id) ? THEME_PRICES[id] : SOUND_PRICES[id])

export const owns = ({ themes, sounds }: Purse, id: Item) =>
  priceOf(id) === 0 || [...themes, ...sounds].includes(id)

/** Adds the coin for a finished game. Call this before adding the game to the history, which the first count starts from. */
export function earnCoin(): void {
  addCoins(1)
}

/** Adds any number of coins. Only for trying out the store in development. */
export function addCoins(count: number): void {
  const purse = readPurse()
  save({ ...purse, coins: purse.coins + count })
}

/** Buys a theme or sound, if the player doesn't have it yet and has enough coins. */
export function buy(id: Item): boolean {
  // Read again, because another tab may have spent the coins.
  const purse = readPurse()
  const price = priceOf(id)
  if (owns(purse, id) || purse.coins < price) return false
  const bought = isThemeId(id) ? { themes: [...purse.themes, id] } : { sounds: [...purse.sounds, id] }
  save({ ...purse, ...bought, coins: purse.coins - price })
  // Browsers can block storage. Then nothing was bought.
  return owns(readPurse(), id)
}

/** The coins and what they bought, up to date after every game and purchase, also in another tab. */
export function usePurse(): Purse {
  const saved = useSyncExternalStore(onSettingChange, () => JSON.stringify(readPurse()))
  return useMemo(() => JSON.parse(saved) as Purse, [saved])
}

export function readPurse(): Purse {
  try {
    const saved = JSON.parse(readSetting(COINS_KEY) ?? 'null') as Partial<Record<'format' | keyof Purse, unknown>> | null
    if (saved?.format === FORMAT && Number.isInteger(saved.coins) && Number(saved.coins) >= 0) {
      return {
        coins: Number(saved.coins),
        themes: Array.isArray(saved.themes) ? saved.themes.filter(isThemeId) : [],
        sounds: Array.isArray(saved.sounds) ? saved.sounds.filter(isSoundChoice) : [],
      }
    }
  } catch {
    // Counted from the history below.
  }
  // Games finished before there were coins count too, as far as they're still saved.
  return { coins: [...pastGames(), ...pastDuels()].filter(({ quit }) => !quit).length, themes: [], sounds: [] }
}

function save(purse: Purse) {
  saveSetting(COINS_KEY, JSON.stringify({ format: FORMAT, ...purse }))
}
