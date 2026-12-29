import { useEffect, useEffectEvent } from 'react'
import { generateDeck } from '../decks/deck'
import { deckId, formatDeckId, parseDeckId, type DeckInMode } from '../decks/ids'
import { gameRules, ownTitle } from '../game/titles'
import { MODES } from '../game/modes'
import { lobbyAddress } from '../pages/address'
import { rulesetFor } from '../settings/RulesetPicker'
import { ShareButton } from '../share/ShareButton'
import { CrossIcon } from '../shell/icons'
import { useText } from '../text/text'
import { DeckPicker } from './DeckPicker'
import type { Membership } from './membership'
import type { PublicMember, Role } from './protocol'
import { useLobby } from './useLobby'
import './Live.css'

interface LobbyRoomProps {
  membership: Membership
  /** With one of the CLOSED codes. */
  onClosed: (reason: number) => void
}

/** Where everyone waits for the game: who is here, which deck they'll play, and how to invite others. */
export function LobbyRoom({ membership, onClosed }: LobbyRoomProps) {
  const t = useText()
  const { lobby, you, isLost, fullRole, closed, send } = useLobby(membership)
  const isHost = you !== undefined && lobby?.hostId === you.id
  const needsDeck = isHost && lobby.deckId === undefined

  const close = useEffectEvent(onClosed)
  useEffect(() => {
    if (closed !== undefined) close(closed)
  }, [closed])

  const pickDeck = ({ deck, modeId }: DeckInMode) => send({ type: 'deck', deckId: deckId(deck, modeId) })
  const pickFirstDeck = useEffectEvent(() =>
    pickDeck({
      deck: generateDeck({ ...MODES.practice.settings, rulesetId: rulesetFor(t.locale) }),
      modeId: 'practice',
    }),
  )
  // So the host can start right away without choosing anything.
  useEffect(() => {
    if (needsDeck) pickFirstDeck()
  }, [needsDeck])

  const code = membership.code.toUpperCase()
  if (!lobby || !you) {
    return (
      <div className="column center" role="status">
        <h1 className="title">{t.lobby.connecting(code)}</h1>
        {isLost && <p className="lead">{t.lobby.noConnection}</p>}
      </div>
    )
  }

  const game = lobby.deckId === undefined ? undefined : parseDeckId(lobby.deckId)
  const host = lobby.members.find(({ id }) => id === lobby.hostId)
  const link = window.location.origin + lobbyAddress(membership.code, t.locale)
  const otherRole: Role = you.role === 'player' ? 'spectator' : 'player'

  return (
    <div className="lobby">
      <p className="lobby-lost" role="status">
        {isLost && t.lobby.lost}
      </p>
      <section className="lobby-invite">
        <h1>{t.lobby.code}</h1>
        <p className="lobby-code">{code}</p>
        <p className="quiet">{t.lobby.howToJoin(window.location.host + lobbyAddress('', t.locale))}</p>
        <ShareButton link={link} message={t.lobby.invitation} className="button">
          {t.lobby.invite}
        </ShareButton>
      </section>
      <section className="lobby-members">
        {memberList('player', t.lobby.players)}
        {memberList('spectator', t.lobby.spectators)}
        <button type="button" className="button text" onClick={() => send({ type: 'role', role: otherRole })}>
          {otherRole === 'player' ? t.lobby.playToo : t.lobby.justWatch}
        </button>
        {fullRole && <p className="lobby-problem" role="alert">{t.lobby.roleFull[fullRole]}</p>}
      </section>
      <section className="lobby-game">
        <h2>{t.lobby.deck}</h2>
        <p className="lobby-deck" role="status">
          {game ? (
            <>
              <b>{ownTitle(t, game.deck, game.modeId) ?? t.deckId.deck(formatDeckId(deckId(game.deck, game.modeId)))}</b>
              <small>{gameRules(t, game.deck, game.modeId)}</small>
            </>
          ) : (
            t.lobby.noDeck
          )}
        </p>
        {isHost && <DeckPicker current={game} onPick={pickDeck} />}
        <p className="later">
          {isHost ? t.lobby.start : t.lobby.waitingFor(host?.name ?? '')}
          <small>{t.comingSoon}</small>
        </p>
        <button type="button" className="button text" onClick={() => send({ type: 'leave' })}>
          {t.lobby.leave}
        </button>
      </section>
    </div>
  )

  function memberList(role: Role, title: (count: number) => string) {
    const members = lobby!.members.filter((member) => member.role === role)
    // Most lobbies have no spectators, so that list only shows up when it's needed.
    if (members.length === 0 && role === 'spectator') return null
    return (
      <>
        <h2>{title(members.length)}</h2>
        <ul>{members.map((member) => memberRow(member))}</ul>
      </>
    )
  }

  function memberRow({ id, name, away }: PublicMember) {
    const facts = [
      id === you!.id && t.lobby.you,
      id === lobby!.hostId && t.lobby.host,
      away && t.lobby.away,
    ].filter((fact) => fact !== false)
    return (
      <li key={id} className={away ? 'away' : undefined}>
        <span>
          <b>{name}</b> {facts.length > 0 && <small>{facts.join(' · ')}</small>}
        </span>
        {isHost && id !== you!.id && (
          <button
            type="button"
            className="small-button"
            aria-label={t.lobby.remove(name)}
            title={t.lobby.remove(name)}
            onClick={() => send({ type: 'remove', id })}
          >
            <CrossIcon size={12} />
          </button>
        )}
      </li>
    )
  }
}
