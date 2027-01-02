import { useState, type ReactNode } from 'react'
import { pageAddress } from '../pages/address'
import { SavedData } from '../settings/SavedData'
import { useText } from '../text/text'
import { Dialog } from './Dialog'
import { CodeIcon, GamepadIcon, InfoIcon, MenuIcon, NewsIcon, PrivacyIcon, ReportIcon, StarIcon } from './icons'
import { PageLink } from './PageLink'
import { useStars } from './useStars'
import { VERSION } from './version'
import './Menu.css'

export interface MenuProps {
  /** The number language picker. Gets a function that closes the menu. Left out where the language can't change. */
  language?: (close: () => void) => ReactNode
  onOpen: (address: string) => void
}

/** Opens a dialog with the language, the saved data and the pages few players need. Left out while playing. */
export function MenuButton({ language, onOpen }: MenuProps) {
  const t = useText()
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="header-button symbol"
        aria-label={t.shell.menu}
        aria-haspopup="dialog"
        title={t.shell.menu}
        onClick={() => setIsOpen(true)}
      >
        <MenuIcon />
      </button>
      {isOpen && (
        <Dialog title={t.shell.menu} onClosed={() => setIsOpen(false)}>
          {(close) => (
            <Menu
              language={language?.(close)}
              onOpen={(address) => {
                close()
                onOpen(address)
              }}
            />
          )}
        </Dialog>
      )}
    </>
  )
}

/** Its own component, so GitHub is only asked for the stars once the menu is open. */
function Menu({ language, onOpen }: { language: ReactNode; onOpen: MenuProps['onOpen'] }) {
  const t = useText()
  const stars = useStars()
  const pages = [
    { page: 'about', name: t.shell.about, icon: <InfoIcon /> },
    { page: 'changelog', name: t.shell.whatsNew, icon: <NewsIcon />, value: `v${VERSION}` },
    { page: 'privacy', name: t.shell.privacy, icon: <PrivacyIcon /> },
  ] as const
  return (
    <ul className="menu-list">
      {language && <li>{language}</li>}
      {pages.map(({ page, name, icon, ...rest }) => (
        <li key={page}>
          <PageLink href={pageAddress(page, t.locale)} onOpen={onOpen}>
            {icon}
            {name}
            {'value' in rest && <> <span className="menu-value">{rest.value}</span></>}
          </PageLink>
        </li>
      ))}
      <li>
        <SavedData />
      </li>
      <li>
        <a href="https://github.com/squalrus/numdeco.de/issues/new/choose">
          <ReportIcon />
          {t.shell.reportIssue}
        </a>
      </li>
      <li>
        <a href="https://github.com/squalrus/numdeco.de">
          <CodeIcon />
          GitHub
          {stars !== undefined && stars > 0 && (
            <span className="menu-value" title={t.shell.stars}>
              <StarIcon /> {stars}
            </span>
          )}
        </a>
      </li>
      <li>
        <a href="https://games.squalr.us">
          <GamepadIcon />
          Squalrus Games <span className="menu-value">© {new Date().getFullYear()}</span>
        </a>
      </li>
    </ul>
  )
}
