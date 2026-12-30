import type { ReactNode } from 'react'
import { pageAddress } from '../pages/address'
import { SoundButton } from '../sound/SoundButton'
import { CoinButton } from '../store/CoinButton'
import { useText } from '../text/text'
import { ThemeButton } from '../themes/ThemeButton'
import { Backdrop } from './Backdrop'
import { StarIcon } from './icons'
import { Logo } from './Logo'
import { PageLink } from './PageLink'
import { SiteNav, type SiteNavProps } from './SiteNav'
import { useStars } from './useStars'
import { VERSION } from './version'
import './Shell.css'

/**
 * Puts the header and footer around a screen. While playing, it also gets the game's own buttons
 * for the header, and leaves out everything that could distract from the number, even the navigation.
 */
export type Frame = (content: ReactNode, playTools?: ReactNode) => ReactNode

interface ShellProps extends SiteNavProps {
  /** The number language picker. Left out where the language can't change. */
  language?: ReactNode
  /** The game's own buttons, such as Quit. Set only while playing. */
  playTools?: ReactNode
  children: ReactNode
}

/** The header around every screen, and the navigation, footer and backdrop around every one except playing. */
export function Shell({ language, playTools, children, ...nav }: ShellProps) {
  const t = useText()
  const stars = useStars()
  const isPlaying = playTools !== undefined
  // The title stays in place when moving between these. The home screen is drawn as a whole.
  const fromTop = nav.section !== undefined && nav.section !== 'start'
  return (
    <>
      {!isPlaying && <Backdrop />}
      <header className={isPlaying ? 'header playing' : 'header'}>
        <PageLink
          className="logo"
          href={pageAddress('start', t.locale)}
          aria-label={t.shell.home}
          onOpen={nav.onOpen}
        >
          <Logo />
        </PageLink>
        {!isPlaying && <SiteNav {...nav} />}
        {playTools}
        {language}
        <SoundButton />
        <ThemeButton />
        {!isPlaying && <CoinButton />}
      </header>
      <main className={isPlaying ? 'play' : fromTop ? 'page from-top' : 'page'}>{children}</main>
      {!isPlaying && (
        <footer className="footer">
          <a href="https://github.com/squalrus/numdeco.de">
            GitHub
            {stars !== undefined && stars > 0 && (
              <span className="stars" title={t.shell.stars}>
                <StarIcon /> {stars}
              </span>
            )}
          </a>
          <a href="https://github.com/squalrus/numdeco.de/issues/new/choose">{t.shell.reportIssue}</a>
          <a href={pageAddress('about', t.locale)}>{t.shell.about}</a>
          <a href={pageAddress('privacy', t.locale)}>{t.shell.privacy}</a>
          <span className="copyright">
            © {new Date().getFullYear()} <a href="https://games.squalr.us">Squalrus Games</a>
          </span>
          <a className="version" href={pageAddress('changelog', t.locale)} title={t.shell.whatsNew}>
            v{VERSION}
          </a>
        </footer>
      )}
    </>
  )
}
