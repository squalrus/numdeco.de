import type { ReactNode } from 'react'
import { useText } from '../text/text'
import { THEME_GROUPS, type ThemeId } from '../themes/themes'

interface ThemeGroupsProps {
  /** Which themes to show. */
  has: (id: ThemeId) => boolean
  tile: (id: ThemeId) => ReactNode
  /** Holds rows with prices instead of tiles. */
  isForSale?: boolean
}

/** Tiles or rows for themes, the light ones and the dark ones each under a heading. */
export function ThemeGroups({ has, tile, isForSale }: ThemeGroupsProps) {
  const t = useText()
  return (['light', 'dark'] as const).map((group) => (
    <section key={group} className="tile-group">
      <h3>{t.theme.groups[group]}</h3>
      <ul className={isForSale ? 'for-sale' : 'tiles'}>
        {THEME_GROUPS[group].filter(has).map((id) => (
          <li key={id}>{tile(id)}</li>
        ))}
      </ul>
    </section>
  ))
}
