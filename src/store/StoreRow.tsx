import type { ReactNode } from 'react'
import { SoundIcon, ThemeIcon } from '../shell/icons'
import { playDemo } from '../sound/sounds'
import type { SoundChoice } from '../sound/soundStyles'
import { useText } from '../text/text'
import type { ThemeId } from '../themes/themes'
import '../themes/themes.css'
import './Store.css'

interface PriceButton {
  /** What the price button says to screen readers, after the name. */
  spokenPrice: string
  isDisabled?: boolean
  onBuy: () => void
  /** The price, or that the player has it. */
  children: ReactNode
}

interface StoreRowProps extends PriceButton {
  name: string
  /** Shows the name, and what it looks or sounds like. */
  item: ReactNode
}

/** Something to buy, and a button with the price. */
function StoreRow({ name, item, spokenPrice, isDisabled, onBuy, children }: StoreRowProps) {
  return (
    <div className="store-row">
      {item}
      <button
        type="button"
        className="small-button"
        aria-label={`${name}: ${spokenPrice}`}
        aria-disabled={isDisabled}
        onClick={isDisabled ? undefined : onBuy}
      >
        {children}
      </button>
    </div>
  )
}

/** A theme in the store, in its own colours like the tile to choose it. */
export function ThemeRow({ id, ...price }: PriceButton & { id: ThemeId }) {
  const t = useText()
  const name = t.theme.names[id]
  const badge = (
    <span className="tile theme-tile" data-theme={id}>
      <ThemeIcon size={20} />
      <b>{name}</b>
    </span>
  )
  return <StoreRow name={name} item={badge} {...price} />
}

/** A sound in the store, with a button to listen to it. */
export function SoundRow({ id, ...price }: PriceButton & { id: Exclude<SoundChoice, 'off'> }) {
  const t = useText()
  const name = t.sound.names[id]
  const listen = t.sound.listen(name)
  const sound = (
    <>
      <button type="button" className="small-button" aria-label={listen} title={listen} onClick={() => playDemo(id)}>
        <SoundIcon on />
      </button>
      <b>{name}</b>
    </>
  )
  return <StoreRow name={name} item={sound} {...price} />
}
