import { useId, type ReactNode, type Ref } from 'react'
import './ModeCard.css'

interface ModeCardProps {
  /** A big number or a symbol. */
  sign: ReactNode
  name: string
  /** Such as "10 numbers". */
  length: string
  /** On what looks like a button inside the card. */
  action: string
  /** Only for cards to choose from: whether this is the chosen one. */
  isChosen?: boolean
  ref?: Ref<HTMLButtonElement>
  onClick: () => void
}

/** A game mode to play or choose, on the home screen and in a lobby. Goes inside an element with the class "modes". */
export function ModeCard({ sign, name, length, action, isChosen, ref, onClick }: ModeCardProps) {
  const id = useId()
  return (
    <button
      type="button"
      className="button"
      aria-labelledby={`${id}-name`}
      aria-describedby={`${id}-length`}
      aria-pressed={isChosen}
      ref={ref}
      onClick={onClick}
    >
      <span className="mode-sign" aria-hidden="true">
        {sign}
      </span>
      <span id={`${id}-name`}>{name}</span>
      <small id={`${id}-length`}>{length}</small>
      {/* Only looks like a button: the whole card is one. */}
      <span className="mode-play" aria-hidden="true">
        {action}
      </span>
    </button>
  )
}
