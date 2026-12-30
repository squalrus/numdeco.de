import { useText } from '../text/text'
import { LeftIcon } from './icons'

interface BackButtonProps {
  onClick: () => void
  /** Says that it leads to the start, where that isn't where the player came from. */
  toStart?: boolean
}

/** Leaves a screen. The last button on it. */
export function BackButton({ onClick, toStart = false }: BackButtonProps) {
  const t = useText()
  return (
    <button type="button" className="button text" onClick={onClick}>
      <LeftIcon size={16} />
      {toStart ? t.backToStart : t.back}
    </button>
  )
}
