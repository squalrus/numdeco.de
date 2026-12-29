import { createContext, useContext } from 'react'
import type { Language } from '../numbers/numberToWords'
import { de } from './de.ts'
import { en, type Text } from './en.ts'

export type { Text }

export const TEXTS: Record<Language, Text> = { en, de }

export const TextContext = createContext<Text>(en)

/** The interface's text in the player's language. */
export function useText(): Text {
  return useContext(TextContext)
}

/** A number with one decimal, such as "41.2", or "41,2" in German. */
export function decimal({ locale }: Text, value: number): string {
  return value.toLocaleString(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    useGrouping: false,
  })
}
