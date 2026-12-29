import type { ReactNode } from 'react'
import { pageAddress } from '../pages/address'
import { ThemeToggle } from '../settings/ThemeToggle'
import { useText } from '../text/text'
import { Backdrop } from './Backdrop'
import { PlayIcon, StarIcon } from './icons'
import { Logo, SiteAddress } from './Logo'
import { useStars } from './useStars'
import { VERSION } from './version'
import './Shell.css'

interface ShellProps {
  /** The number language picker. Left out where the language can't change. */
  language?: ReactNode
  /** Opens a deck by its ID. Only the start screen offers it. */
  onPlayDeck?: () => void
  /** The start screen shows the name itself, so the header there has only the mark. */
  showName: boolean
  onHome: () => void
  children: ReactNode
}

/** The header, footer and backdrop around every screen except playing. */
export function Shell({ language, onPlayDeck, showName, onHome, children }: ShellProps) {
  const t = useText()
  const stars = useStars()
  return (
    <>
      <Backdrop />
      <header className={language ? 'header' : 'header roomy'}>
        <a
          className="logo"
          href={pageAddress('start', t.locale)}
          aria-label={t.shell.home}
          onClick={(event) => {
            // Opening the start screen in a new tab should still work.
            if (event.ctrlKey || event.metaKey || event.shiftKey) return
            event.preventDefault()
            onHome()
          }}
        >
          <Logo />
          {showName && (
            <span className="logo-name">
              Num Decode
              <small>
                <SiteAddress />
              </small>
            </span>
          )}
        </a>
        {onPlayDeck && (
          <button type="button" className="header-deck" aria-label={t.start.playDeck} onClick={onPlayDeck}>
            <PlayIcon />
            <span className="long-name">{t.start.playDeck}</span>
            <span className="short-name">{t.start.playDeckShort}</span>
          </button>
        )}
        {language}
        <ThemeToggle />
      </header>
      <main className="page">{children}</main>
      <footer className="footer">
        <a href="https://github.com/squalrus/numdeco.de">
          GitHub
          {stars !== undefined && stars > 0 && (
            <span className="stars" title={t.shell.stars}>
              <StarIcon /> {stars}
            </span>
          )}
        </a>
        <a href={pageAddress('about', t.locale)}>{t.shell.about}</a>
        <a href={pageAddress('privacy', t.locale)}>{t.shell.privacy}</a>
        <a className="version" href={pageAddress('changelog', t.locale)} title={t.shell.whatsNew}>
          v{VERSION}
        </a>
      </footer>
    </>
  )
}
