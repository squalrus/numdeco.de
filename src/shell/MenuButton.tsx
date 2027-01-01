import { useState } from 'react'
import { pageAddress } from '../pages/address'
import { SoundButton } from '../sound/SoundButton'
import { useText } from '../text/text'
import { ThemeButton } from '../themes/ThemeButton'
import { Dialog } from './Dialog'
import { MenuIcon, StarIcon } from './icons'
import { PageLink } from './PageLink'
import { useStars } from './useStars'
import './Menu.css'

interface MenuProps {
  onOpen: (address: string) => void
}

/** Opens a dialog with the settings and the pages few players need. Left out while playing. */
export function MenuButton({ onOpen }: MenuProps) {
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
function Menu({ onOpen }: MenuProps) {
  const t = useText()
  const stars = useStars()
  const pages = [
    ['about', t.shell.about],
    ['changelog', t.shell.whatsNew],
    ['privacy', t.shell.privacy],
  ] as const
  return (
    <>
      <section>
        <h3>{t.shell.settings}</h3>
        <ul className="menu-list">
          <li>
            <SoundButton inMenu />
          </li>
          <li>
            <ThemeButton inMenu />
          </li>
        </ul>
      </section>
      <section>
        <h3>{t.shell.more}</h3>
        <ul className="menu-list">
          {pages.map(([page, name]) => (
            <li key={page}>
              <PageLink href={pageAddress(page, t.locale)} onOpen={onOpen}>
                {name}
              </PageLink>
            </li>
          ))}
          <li>
            <a href="https://github.com/squalrus/numdeco.de/issues/new/choose">{t.shell.reportIssue}</a>
          </li>
          <li>
            <a href="https://github.com/squalrus/numdeco.de">
              GitHub
              {stars !== undefined && stars > 0 && (
                <span className="menu-value" title={t.shell.stars}>
                  <StarIcon /> {stars}
                </span>
              )}
            </a>
          </li>
        </ul>
      </section>
    </>
  )
}
