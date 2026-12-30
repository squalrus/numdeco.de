import type { ReactNode } from 'react'
import { ThemeIcon } from '../shell/icons'
import { useText } from '../text/text'
import type { ThemeId } from '../themes/themes'
import '../themes/themes.css'
import './Store.css'

interface TileActions {
  isCurrent?: boolean
  onClick: () => void
  /** At the end, such as a check mark. */
  children?: ReactNode
}

interface TileProps extends TileActions {
  icon: ReactNode
  name: string
  /** Shows the tile in this theme's colours. */
  themeId?: ThemeId
}

/** A button for one theme or sound, in a grid of them. */
export function Tile({ icon, name, themeId, isCurrent, onClick, children }: TileProps) {
  return (
    <button
      type="button"
      className={themeId ? 'tile theme-tile' : 'tile'}
      data-theme={themeId}
      aria-current={isCurrent}
      onClick={onClick}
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
  return <Tile icon={<ThemeIcon size={20} />} name={t.theme.names[id]} themeId={id} {...actions} />
}
