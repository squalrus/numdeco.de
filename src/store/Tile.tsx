import type { ReactNode } from 'react'
import { ThemeIcon } from '../shell/icons'
import { useText } from '../text/text'
import type { ThemeId } from '../themes/themes'
import '../themes/themes.css'
import './Store.css'

interface TileActions {
  isCurrent?: boolean
  isDisabled?: boolean
  /** In one line, for choosing among what the player has. */
  isSmall?: boolean
  onClick: () => void
  /** Below the name, such as the price. */
  children?: ReactNode
}

interface TileProps extends TileActions {
  icon: ReactNode
  name: string
  /** Shows the tile in this theme's colours. */
  themeId?: ThemeId
}

/** A button for one theme or sound, in a grid of them. */
export function Tile({ icon, name, themeId, isCurrent, isDisabled, isSmall, onClick, children }: TileProps) {
  return (
    <button
      type="button"
      className={['tile', themeId && 'theme-tile', isSmall && 'small'].filter(Boolean).join(' ')}
      data-theme={themeId}
      aria-current={isCurrent}
      aria-disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
    >
      {icon}
      <b>{name}</b>
      <span className="tile-note">{children}</span>
    </button>
  )
}

/** A tile for a theme, in its own colours. */
export function ThemeTile({ id, ...actions }: TileActions & { id: ThemeId }) {
  const t = useText()
  return <Tile icon={<ThemeIcon size={actions.isSmall ? 20 : 32} />} name={t.theme.names[id]} themeId={id} {...actions} />
}
