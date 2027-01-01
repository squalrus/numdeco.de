import type { ReactNode } from 'react'
import { pageAddress } from '../pages/address'
import { SoundButton } from '../sound/SoundButton'
import { CoinButton } from '../store/CoinButton'
import { useText } from '../text/text'
import { ThemeButton } from '../themes/ThemeButton'
import { Backdrop } from './Backdrop'
import { Logo } from './Logo'
import { MenuButton, type MenuProps } from './MenuButton'
import { PageLink } from './PageLink'
import { SiteNav, type SiteNavProps } from './SiteNav'
import './Shell.css'

/**
 * Puts the header and navigation around a screen. While playing, it also gets the game's own buttons
 * for the header, and leaves out everything that could distract from the number, even the navigation.
 */
export type Frame = (content: ReactNode, playTools?: ReactNode) => ReactNode

interface ShellProps extends SiteNavProps {
  /** The number language picker for the menu. Left out where the language can't change. */
  language?: MenuProps['language']
  /** The game's own buttons, such as Quit. Set only while playing. */
  playTools?: ReactNode
  children: ReactNode
}

/**
 * The header around every screen, and the navigation, menu and backdrop around every one except
 * playing. Sound and theme are always one press away.
 */
export function Shell({ language, playTools, children, ...nav }: ShellProps) {
  const t = useText()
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
        <SoundButton />
        <ThemeButton />
        {!isPlaying && (
          <>
            <CoinButton />
            <MenuButton language={language} onOpen={nav.onOpen} />
          </>
        )}
      </header>
      <main className={isPlaying ? 'play' : fromTop ? 'page from-top' : 'page'}>{children}</main>
    </>
  )
}
