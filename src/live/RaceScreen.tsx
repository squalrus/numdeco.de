import { useEffect, useState } from 'react'
import { parseDeckId } from '../decks/ids'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { Countdown } from '../game/Countdown'
import type { Game } from '../game/game'
import { MODES } from '../game/modes'
import { PlayScreen, PlayTools } from '../game/PlayScreen'
import { gameRules } from '../game/titles'
import type { Frame } from '../shell/Shell'
import { useText } from '../text/text'
import { Leaderboard, Leaders } from './Leaderboard'
import type { PublicLobby, PublicMember } from './protocol'
import { ranked } from './race'
import type { LobbyActions, RaceState } from './useLobby'

interface RaceScreenProps extends LobbyActions {
  lobby: PublicLobby
  you: PublicMember
  race: RaceState
  game?: Game
  isLost: boolean
  /** The site's header and footer. */
  frame: Frame
  onDone: () => void
}

/** A race: the countdown, the player's own game, then everyone's scores. Give each race its own key. */
export function RaceScreen(props: RaceScreenProps) {
  const { lobby, you, race, game, isLost, frame, onDone, send, answer, checkTime, quitRace } = props
  const t = useText()
  const seconds = useSecondsTo(race.zeroAt)
  const { deck, modeId } = parseDeckId(race.deckId)!
  const { limits } = MODES[modeId]
  const isHost = lobby.hostId === you.id
  const lost = (
    <p className="lobby-lost" role="status">
      {isLost && t.lobby.lost}
    </p>
  )

  if (seconds > 0 && !race.isOver) {
    return frame(
      <div className="column center race-countdown">
        <h1 className="title">{t.race.getReady}</h1>
        <div className="race-seconds" role="timer">
          <SegmentDisplay digits={String(seconds)} />
        </div>
        <p className="lead">{gameRules(t, deck, modeId)}</p>
      </div>,
    )
  }
  if (game && game.finishedAt === undefined) {
    return frame(
      <PlayScreen
        // The playing screen uses the page's clock.
        game={{ ...game, startedAt: race.zeroAt, roundStartedAt: race.zeroAt + game.roundStartedAt }}
        onSubmit={answer}
        onTimeUp={checkTime}
      >
        {lost}
        <Leaders standings={race.standings} youId={you.id} />
      </PlayScreen>,
      <PlayTools deck={deck} modeId={modeId} onQuit={quitRace} />,
    )
  }

  const total =
    deck.kind === 'picked' ? deck.challenges.length : 'rounds' in limits ? limits.rounds : undefined
  const winners = ranked(race.standings).filter(({ rank, quit }) => rank === 1 && !quit)
  const isRacing = race.standings.some(({ id }) => id === you.id)
  return frame(
    <div className={you.role === 'spectator' ? 'race-board big' : 'race-board'}>
      {lost}
      <div className="race-heading">
        <div>
          <h1>{race.isOver ? heading() : isRacing ? t.race.finished : t.race.running}</h1>
          <p className="quiet">{gameRules(t, deck, modeId)}</p>
        </div>
        {!race.isOver && modeId === 'timeAttack' && (
          <Countdown deadline={race.zeroAt + MODES.timeAttack.limits.timeLimit} onTimeUp={() => {}} onEnding={() => {}} />
        )}
        {you.role === 'spectator' && (
          <p className="race-code">
            {t.lobby.code} <b>{lobby.code.toUpperCase()}</b>
          </p>
        )}
      </div>
      <Leaderboard standings={race.standings} youId={you.id} total={total} />
      {!race.isOver && (
        <p className="quiet center">{isRacing || you.role === 'spectator' ? t.race.waiting : t.race.playNext}</p>
      )}
      <div className="race-actions">
        {race.isOver && isHost && lobby.members.some(({ role, away }) => role === 'player' && !away) && (
          <button type="button" className="button primary" autoFocus onClick={() => send({ type: 'start' })}>
            {t.race.again}
          </button>
        )}
        {race.isOver && (
          <button type="button" className={isHost ? 'button' : 'button primary'} onClick={onDone}>
            {t.race.toLobby}
          </button>
        )}
        {!race.isOver && isHost && (
          <button type="button" className="button text" onClick={() => send({ type: 'end' })}>
            {t.race.end}
          </button>
        )}
      </div>
    </div>,
  )

  function heading(): string {
    if (winners.length === 0) return t.race.over
    if (winners.some(({ id }) => id === you.id)) return winners.length > 1 ? t.race.tie : t.race.youWin
    return winners.length > 1 ? t.race.tie : t.race.wins(winners[0]!.name)
  }
}

/** Whole seconds until a moment on the performance.now() clock, or 0 once it has passed. */
function useSecondsTo(moment: number): number {
  const secondsLeft = () => Math.max(0, Math.ceil((moment - performance.now()) / 1000))
  const [seconds, setSeconds] = useState(secondsLeft)
  useEffect(() => {
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((moment - performance.now()) / 1000))
      setSeconds(left)
      if (left === 0) clearInterval(timer)
    }, 30)
    return () => clearInterval(timer)
  }, [moment])
  return seconds
}
