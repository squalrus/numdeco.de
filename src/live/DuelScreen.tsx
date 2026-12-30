import { useEffect, useState, type ReactNode } from 'react'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { DigitEntry } from '../entry/DigitEntry'
import { Verdict } from '../game/Verdict'
import { Prompt } from '../numbers/Prompt'
import { RULESETS } from '../numbers/numberToWords'
import type { Frame } from '../shell/Shell'
import { QuitIcon } from '../shell/icons'
import { playSound } from '../sound/sounds'
import { decimal, useText, type Text } from '../text/text'
import { answerLimitMs, isDueling, MIN_DUELISTS, rankedDuelists, type DuelSettings, type NumberResult } from './duel'
import type { PublicLobby, PublicMember } from './protocol'
import type { DuelState, LobbyActions } from './useLobby'
import { useSecondsTo } from './useSecondsTo'

interface DuelScreenProps extends Pick<LobbyActions, 'send' | 'guess' | 'quitDuel'> {
  lobby: PublicLobby
  you: PublicMember
  duel: DuelState
  isLost: boolean
  /** The site's header and footer. */
  frame: Frame
  onDone: () => void
}

/** For example "Duel · First to 4 · English". */
export function duelRules(t: Text, { target, rulesetId }: DuelSettings): string {
  return [t.modes.duel, t.duel.firstTo(target), RULESETS[rulesetId].name].join(' · ')
}

/** A duel: each number, who got it, and the final result. Give each duel its own key. */
export function DuelScreen({ lobby, you, duel, isLost, frame, onDone, send, guess, quitDuel }: DuelScreenProps) {
  const t = useText()
  const { round, value, last, isOver, winnerId, ownGuess, shownAt, rulesetId } = duel
  const seconds = useSecondsTo(value === undefined && !isOver ? shownAt : undefined)
  const isHost = lobby.hostId === you.id
  const isPlaying = isDueling(duel, you.id)
  const own = duel.standings.find(({ id }) => id === you.id)
  const isOut = own?.isOut || ownGuess?.isRight === false
  const nameOf = (id: string) => duel.standings.find((standing) => standing.id === id)?.name ?? ''

  const guessed = ownGuess?.isRight
  useEffect(() => {
    if (guessed !== undefined) playSound(guessed ? 'right' : 'wrong')
  }, [guessed])
  useEffect(() => {
    if (isOver) playSound('end')
  }, [isOver])

  const lost = (
    <p className="lobby-lost" role="status">
      {isLost && t.lobby.lost}
    </p>
  )
  const tools = isPlaying ? (
    <button type="button" className="header-button leave" onClick={quitDuel}>
      <QuitIcon />
      {t.game.quit}
    </button>
  ) : undefined

  if (value !== undefined && isPlaying && !isOut) {
    return frame(
      <>
        <DuelPoints duel={duel} youId={you.id} />
        {lost}
        <DigitEntry key={round} onSubmit={guess} verdict={guessed ? 'right' : undefined}>
          <Prompt challenge={{ value, rulesetId }} />
          <TimeLeft key={round} value={value} shownAt={shownAt} />
        </DigitEntry>
      </>,
      tools,
    )
  }

  // Playing hides the footer and more, so keep it that way between numbers, or the page would jump.
  return frame(
    <div className={you.role === 'spectator' ? 'race-board duel-board big' : 'race-board duel-board'}>
      {lost}
      <div className="duel-number" role="status">
        {content()}
      </div>
      <DuelBoard duel={duel} youId={you.id} />
      {!isOver && !isPlaying && (
        <p className="quiet center">{own || you.role === 'spectator' ? t.duel.watching : t.duel.playNext}</p>
      )}
      <div className="race-actions">
        {isOver && isHost && lobby.duel && playerCount(lobby) >= MIN_DUELISTS && (
          // Not focused, because someone still typing could press Enter just as the duel ends.
          <button type="button" className="button primary" onClick={() => send({ type: 'start' })}>
            {t.duel.again}
          </button>
        )}
        {isOver && (
          <button type="button" className={isHost ? 'button' : 'button primary'} onClick={onDone}>
            {t.race.toLobby}
          </button>
        )}
        {!isOver && isHost && !isPlaying && (
          <button type="button" className="button text" onClick={() => send({ type: 'end' })}>
            {t.duel.end}
          </button>
        )}
      </div>
    </div>,
    tools,
  )

  function content(): ReactNode {
    if (isOver) {
      return (
        <>
          <h1>{winnerId === undefined ? t.duel.over : winnerId === you.id ? t.race.youWin : t.race.wins(nameOf(winnerId))}</h1>
          <p className="quiet">{duelRules(t, duel)}</p>
          {last && lastNumber(last)}
        </>
      )
    }
    if (value !== undefined) {
      return (
        <>
          <Prompt challenge={{ value, rulesetId }} />
          <TimeLeft key={round} value={value} shownAt={shownAt} />
          {isPlaying && <Verdict correct={false}>{t.duel.out}</Verdict>}
        </>
      )
    }
    if (last) {
      return (
        <>
          {lastNumber(last)}
          <p className="quiet">{t.duel.nextIn(seconds)}</p>
        </>
      )
    }
    return (
      <>
        <h1>{t.race.getReady}</h1>
        <div className="race-seconds" role="timer">
          <SegmentDisplay digits={String(seconds)} />
        </div>
        <p className="lead">{duelRules(t, duel)}</p>
        <p className="quiet">{t.duel.help}</p>
      </>
    )
  }

  function lastNumber({ value, winnerId, ms }: NumberResult) {
    const isYou = winnerId === you.id
    return (
      <>
        <p className="duel-result">
          {winnerId === undefined ? t.duel.nobody : isYou ? t.duel.yourPoint : t.duel.point(nameOf(winnerId))}
        </p>
        <Prompt challenge={{ value, rulesetId }} />
        <div className="duel-digits">
          <SegmentDisplay digits={String(value)} />
        </div>
        {winnerId !== undefined && (
          <p className="quiet">{ms === undefined ? t.duel.lastLeft : `${decimal(t, ms / 1000)} s`}</p>
        )}
      </>
    )
  }
}

export const playerCount = ({ members }: PublicLobby) =>
  members.filter(({ role, away }) => role === 'player' && !away).length

/** The bar that shrinks until time runs out, also for someone who sees the number later. */
function TimeLeft({ value, shownAt }: { value: number; shownAt: number }) {
  // Only once, because a new delay would move an animation that is already running.
  const [delay] = useState(() => Math.min(0, Math.round(shownAt - performance.now())))
  return (
    <div className="speed-bonus" aria-hidden="true">
      <div style={{ animationDuration: `${answerLimitMs(value)}ms`, animationDelay: `${delay}ms` }} />
    </div>
  )
}

const LEADERS = 3

/** The first few and the player's own points, small enough to show while playing. */
function DuelPoints({ duel, youId }: { duel: DuelState; youId: string }) {
  const t = useText()
  const shown = rankedDuelists(duel).filter(({ id }, i) => i < LEADERS || id === youId)
  return (
    <div className="duel-points">
      <ol className="leaders" aria-label={t.duel.standings}>
        {shown.map(({ id, name, points, isOut }) => (
          <li key={id} className={[id === youId && 'own', isOut && 'out'].filter(Boolean).join(' ') || undefined}>
            <span>{name}</span> <b>{points}</b>
          </li>
        ))}
      </ol>
      <span className="quiet">{t.duel.firstTo(duel.target)}</span>
    </div>
  )
}

/** Everyone's points, the leader first. */
function DuelBoard({ duel, youId }: { duel: DuelState; youId: string }) {
  const t = useText()
  return (
    <ol className={duel.standings.length > 8 ? 'leaderboard many' : 'leaderboard'} aria-label={t.duel.standings}>
      {rankedDuelists(duel).map(({ id, name, rank, points, isOut, quit }) => (
        <li key={id} className={id === youId ? 'own' : undefined} aria-current={id === youId}>
          <span className="rank">{rank}</span>
          <span className="racer">
            <b>{name}</b> {(quit || isOut) && <small>{quit ? t.quitGame : t.duel.outShort}</small>}
          </span>
          <b className="racer-score">{points}</b>
        </li>
      ))}
    </ol>
  )
}
