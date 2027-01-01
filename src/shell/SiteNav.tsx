import { useEffect, useRef, useState } from 'react'
import { leaveLobby } from '../live/leaveLobby'
import { useMembership, type Membership } from '../live/membership'
import { lobbyAddress, pageAddress } from '../pages/address'
import { useText } from '../text/text'
import { useFollowZoom } from './followZoom'
import { DeckIcon, FriendsIcon, HomeIcon, StatsIcon } from './icons'
import { PageLink } from './PageLink'
import './SiteNav.css'

/** The parts of the site the navigation leads to. */
export type Section = 'start' | 'daily' | 'stats' | 'friends'

export interface SiteNavProps {
  /** Left out on a screen that belongs to none of them, such as a result. */
  section?: Section
  /** The code of the lobby on the screen, which needs no way back to itself. */
  shownLobby?: string
  onOpen: (address: string) => void
}

/**
 * Leads to the main pages, and back to a lobby the player is in. It's in the header on wide
 * screens, and at the bottom of the window on phones.
 */
export function SiteNav({ section, shownLobby, onOpen }: SiteNavProps) {
  const t = useText()
  const membership = useMembership()
  const bar = useRef<HTMLElement>(null)
  useFollowZoom(bar)
  // Without a key the server hasn't let them in yet.
  const lobby = membership?.key === undefined ? undefined : membership
  const goesBack = lobby !== undefined && lobby.code !== shownLobby
  const pages = [
    { id: 'start', address: pageAddress('start', t.locale), name: t.nav.start, icon: <HomeIcon /> },
    { id: 'daily', address: pageAddress('daily', t.locale), name: t.nav.daily, icon: <DeckIcon size={22} /> },
    { id: 'stats', address: pageAddress('history', t.locale), name: t.stats.title, icon: <StatsIcon size={22} /> },
  ] as const
  const current = (id: Section) => (id === section ? 'page' : undefined)
  return (
    <nav ref={bar} className={goesBack ? 'nav in-lobby' : 'nav'} aria-label={t.nav.label}>
      <div className="nav-links">
        {pages.map(({ id, address, name, icon }) => (
          <PageLink key={id} className={`nav-${id}`} href={address} aria-current={current(id)} onOpen={onOpen}>
            <span className="nav-icon">{icon}</span>
            {name}
          </PageLink>
        ))}
        <PageLink
          className="nav-friends"
          href={lobbyAddress(lobby?.code ?? '', t.locale)}
          aria-label={lobby ? t.nav.inLobby(lobby.code.toUpperCase()) : t.lobby.title}
          aria-current={current('friends')}
          onOpen={onOpen}
        >
          <span className="nav-icon">
            <FriendsIcon size={22} />
            {lobby && <span className="nav-dot" />}
          </span>
          <span className="narrow-name">{t.nav.friends}</span>
          <span className="wide-name">{t.lobby.title}</span>
        </PageLink>
      </div>
      {goesBack && <LobbyTools membership={lobby} onOpen={onOpen} />}
    </nav>
  )
}

/** The way back to the lobby, and out of it. Leaving asks first, because it can't be undone. */
function LobbyTools({ membership, onOpen }: { membership: Membership; onOpen: (address: string) => void }) {
  const t = useText()
  const [isAsking, setIsAsking] = useState(false)
  const leaveButton = useRef<HTMLButtonElement>(null)
  const hasAsked = useRef(false)
  const code = membership.code.toUpperCase()

  // The question takes the button's place on phones, so the focus can only return once it's gone.
  useEffect(() => {
    if (!isAsking && hasAsked.current) leaveButton.current?.focus()
    hasAsked.current = isAsking
  }, [isAsking])

  return (
    <div className={isAsking ? 'nav-lobby asking' : 'nav-lobby'}>
      <div className="nav-lobby-buttons">
        <PageLink className="header-button lobby-link" href={lobbyAddress(membership.code, t.locale)} onOpen={onOpen}>
          {t.nav.lobby} <span className="nav-code">{code}</span> <span className="nav-arrow" aria-hidden="true">→</span>
        </PageLink>
        <button
          ref={leaveButton}
          type="button"
          className="header-button"
          aria-expanded={isAsking}
          onClick={() => setIsAsking(!isAsking)}
        >
          {t.nav.leave}
        </button>
      </div>
      {isAsking && (
        <div
          className="nav-question"
          role="alertdialog"
          aria-labelledby="leave-question"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setIsAsking(false)
          }}
        >
          <p id="leave-question">{t.nav.reallyLeave(code)}</p>
          <div>
            <button type="button" className="header-button lobby-link" autoFocus onClick={() => setIsAsking(false)}>
              {t.nav.stay}
            </button>
            <button type="button" className="header-button" onClick={() => leaveLobby(membership)}>
              {t.nav.leave}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
