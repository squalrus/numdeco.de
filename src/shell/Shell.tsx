import type { ReactNode } from 'react'
import { ThemeToggle } from '../settings/ThemeToggle'
import { Backdrop } from './Backdrop'
import { StarIcon } from './icons'
import { Logo, SiteAddress } from './Logo'
import { useStars } from './useStars'
import { VERSION } from './version'
import './Shell.css'

interface ShellProps {
  /** The number language picker. Left out where the language can't change. */
  language?: ReactNode
  /** The start screen shows the name itself, so the header there has only the mark. */
  showName: boolean
  onHome: () => void
  children: ReactNode
}

/** The header, footer and backdrop around every screen except playing. */
export function Shell({ language, showName, onHome, children }: ShellProps) {
  const stars = useStars()
  return (
    <>
      <Backdrop />
      <header className={language ? 'header' : 'header roomy'}>
        <a
          className="logo"
          href="/"
          aria-label="Num Decode, start"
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
        {language}
        <ThemeToggle />
      </header>
      <main className="page">{children}</main>
      <footer className="footer">
        <a href="https://github.com/squalrus/numdeco.de">
          GitHub
          {stars !== undefined && stars > 0 && (
            <span className="stars" title="Stars on GitHub">
              <StarIcon /> {stars}
            </span>
          )}
        </a>
        <a href="/about">About</a>
        <a className="version" href="/changelog" title="What’s new">
          v{VERSION}
        </a>
      </footer>
    </>
  )
}
