import { useState } from 'react'
import type { Game } from '../game/game'
import type { ModeId } from '../game/modes'
import { BackButton } from '../shell/BackButton'
import type { Frame } from '../shell/Shell'
import { useText, type Text } from '../text/text'
import type { PublicDuel } from './duel'
import { LobbyForm } from './LobbyForm'
import { LobbyRoom } from './LobbyRoom'
import { forgetMembership, readMembership, saveMembership, type Membership } from './membership'
import { CLOSED } from './protocol'

interface LobbyScreenProps {
  /** The lobby in the address. Without one, the player can create a lobby or type in a code. */
  code?: string
  /** The site's header and navigation. */
  frame: Frame
  onRecord: (game: Game, modeId: ModeId) => void
  onRecordDuel: (duel: PublicDuel, youId: string, hasPlayed: boolean, ms: number) => void
  onOpen: (code: string) => void
  /** Goes to the page for creating or joining a lobby. */
  onNew: () => void
  onHome: () => void
}

/** Everything about a lobby: joining it, being in it, and why it ended. */
export function LobbyScreen({ code, frame, onRecord, onRecordDuel, onOpen, onNew, onHome }: LobbyScreenProps) {
  const t = useText()
  const [membership, setMembership] = useState(() => (code === undefined ? undefined : readMembership(code)))
  const [closed, setClosed] = useState<number>()

  function enter(entered: Membership) {
    saveMembership(entered)
    if (entered.code === code) setMembership(entered)
    else onOpen(entered.code)
  }

  function end(reason: number) {
    if (!KEEPS_PLACE.includes(reason)) forgetMembership()
    if (reason === CLOSED.left) onHome()
    else setClosed(reason)
  }

  if (closed !== undefined) {
    const isReplaced = closed === CLOSED.replaced
    const { title, help } = endingText(t, closed)
    return frame(
      <div className="column center">
        <h1 className="title">{title}</h1>
        <p className="lead">{help}</p>
        {isReplaced || closed === CLOSED.outdated || closed === CLOSED.badMessage ? (
          // Loading the page again gets the newest version, and takes the place in the lobby back.
          <button type="button" className="button primary" autoFocus onClick={() => window.location.reload()}>
            {isReplaced ? t.lobby.useHere : t.lobby.reload}
          </button>
        ) : (
          <button type="button" className="button primary" autoFocus onClick={onNew}>
            {t.lobby.another}
          </button>
        )}
        <BackButton onClick={onHome} toStart />
      </div>,
    )
  }
  if (!membership) return frame(<LobbyForm code={code} onEnter={enter} onBack={onHome} />)
  return (
    <LobbyRoom membership={membership} frame={frame} onRecord={onRecord} onRecordDuel={onRecordDuel} onClosed={end} />
  )
}

/** The server still has a place for someone who was disconnected for one of these reasons. */
const KEEPS_PLACE: readonly number[] = [CLOSED.replaced, CLOSED.outdated, CLOSED.badMessage]

function endingText({ lobby: { endings } }: Text, reason: number): { title: string; help: string } {
  switch (reason) {
    case CLOSED.notFound:
      return endings.notFound
    case CLOSED.full:
      return endings.full
    case CLOSED.removed:
      return endings.removed
    case CLOSED.replaced:
      return endings.replaced
    case CLOSED.ended:
      return endings.ended
    default:
      return endings.outdated
  }
}
