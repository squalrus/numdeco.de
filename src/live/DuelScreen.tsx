import { useEffect, useState, type ReactNode } from 'react'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { DigitEntry } from '../entry/DigitEntry'
import type { Mark } from '../game/game'
import { SecondsToStart } from '../game/GetReady'
import { useSecondsTo } from '../game/useSecondsTo'
import { useStartSound } from '../game/useStartSound'
import { Prompt } from '../numbers/Prompt'
import { RULESETS } from '../numbers/numberToWords'
import { MarkIcon, Squares } from '../results/RunPattern'
import type { Frame } from '../shell/Shell'
import { CheckIcon, QuitIcon } from '../shell/icons'
import { playKey, playSound } from '../sound/sounds'
import { decimal, useText, type Text } from '../text/text'
import {
  ANSWER_LIMIT_MS,
  breakMs,
  isDueling,
  MIN_DUELISTS,
  rankedDuelists,
  revealedCount,
  type DuelSettings,
  type NumberAnswer,
  type NumberResult,
} from './duel'
import type { PublicLobby, PublicMember } from './protocol'
import type { DuelState, LobbyActions } from './useLobby'

interface DuelScreenProps extends Pick<LobbyActions, 'send' | 'guess' | 'quitDuel'> {
  lobby: PublicLobby
  you: PublicMember
  duel: DuelState
  isLost: boolean
  /** The site's header and navigation. */
  frame: Frame
  onDone: () => void
}

/** For example "Duel · First to 4 · English". */
export function duelRules(t: Text, { target, rulesetId }: DuelSettings): string {
  return [t.modes.duel, t.duel.firstTo(target), RULESETS[rulesetId].name].join(' · ')
}

/** A duel: each number, how everyone did on it, and the final result. Give each duel its own key. */
export function DuelScreen({ lobby, you, duel, isLost, frame, onDone, send, guess, quitDuel }: DuelScreenProps) {
  const t = useText()
  const { round, value, last, isDecided, isOver, winnerId, ownGuess, shownAt, rulesetId } = duel
  const seconds = useSecondsTo(value === undefined && !isOver ? shownAt : undefined)
  // Only the first number has a countdown with sounds. Between numbers, the reveal has its own.
  useStartSound(isOver ? undefined : value !== undefined ? 'started' : last ? undefined : 'counting')
  const isHost = lobby.hostId === you.id
  const isPlaying = isDueling(duel, you.id)
  const own = duel.standings.find(({ id }) => id === you.id)
  /** Still true in the last reveal, when there's nothing left to play. */
  const isTakingPart = own !== undefined && !own.quit && !isOver
  const nameOf = (id: string) => duel.standings.find((standing) => standing.id === id)?.name ?? ''

  const answers = value === undefined && !isOver ? (last?.answers ?? []) : []
  const revealed = useRevealed(answers.length, shownAt - breakMs(answers.length, isDecided))
  const isRevealed = revealed === answers.length

  const ownPlace = answers.findIndex(({ id }) => id === you.id)
  const ownMark = ownPlace >= answers.length - revealed ? answers[ownPlace]?.mark : undefined
  useEffect(() => {
    if (ownMark) playSound(ownMark === 'retried' ? 'wrong' : 'right')
  }, [ownMark, round])
  useEffect(() => {
    if (isOver) playSound('end')
  }, [isOver])

  const lost = (
    <p className="lobby-lost" role="status">
      {isLost && t.lobby.lost}
    </p>
  )
  const tools = isTakingPart ? (
    // Once the duel is decided, there's nothing to quit, so this only leaves the screen.
    <button type="button" className="header-button leave" onClick={isPlaying ? quitDuel : onDone}>
      <QuitIcon />
      {t.game.quit}
    </button>
  ) : undefined

  if (value !== undefined && isPlaying && !ownGuess && !own?.hasAnswered) {
    return frame(
      <>
        <DuelPoints duel={duel} youId={you.id} />
        {lost}
        <DigitEntry
          key={round}
          onSubmit={(digits) => {
            // Not the sound for right or wrong: that stays secret until the reveal.
            playKey('submit')
            guess(digits)
          }}
        >
          <Prompt challenge={{ value, rulesetId }} />
          <TimeLeft key={round} shownAt={shownAt} />
        </DigitEntry>
      </>,
      tools,
    )
  }

  // Playing hides the navigation and more, so keep it that way between numbers, or the page would jump.
  return frame(
    <div className={you.role === 'spectator' ? 'race-board duel-board big' : 'race-board duel-board'}>
      {lost}
      <div className="duel-number" role="status">
        {content()}
      </div>
      {answers.length > 0 ? (
        <Reveal key={round} duel={duel} answers={answers} revealed={revealed} youId={you.id} />
      ) : (
        <DuelBoard duel={duel} youId={you.id} />
      )}
      {!isOver && !isTakingPart && (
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
        {!isOver && isHost && !isTakingPart && (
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
        </>
      )
    }
    if (value !== undefined) {
      return (
        <>
          <Prompt challenge={{ value, rulesetId }} />
          <TimeLeft key={round} shownAt={shownAt} />
          {ownGuess && (
            <div className="duel-digits">
              <SegmentDisplay digits={ownGuess.digits} />
            </div>
          )}
          {isPlaying && <p className="quiet">{t.duel.waiting}</p>}
        </>
      )
    }
    if (last) {
      return (
        <>
          <p className="duel-result">{isRevealed ? pointText(last) : t.duel.whoGotIt}</p>
          <Prompt challenge={{ value: last.value, rulesetId }} />
          <div className="duel-digits">
            <SegmentDisplay digits={String(last.value)} />
          </div>
          {/* Takes up its line from the start, so the list below doesn't move. */}
          <p className="quiet duel-next">{isRevealed && !isDecided && t.duel.nextIn(seconds)}</p>
        </>
      )
    }
    return (
      <>
        <h1>{t.race.getReady}</h1>
        <SecondsToStart seconds={seconds} />
        <p className="lead">{duelRules(t, duel)}</p>
        <p className="quiet">{t.duel.help}</p>
      </>
    )
  }

  function pointText({ answers: [best] }: NumberResult): string {
    if (best?.mark !== 'fast') return t.duel.nobody
    return best.id === you.id ? t.duel.yourPoint : t.duel.point(nameOf(best.id))
  }
}

/** How many of a number's answers are already revealed. The reveal starts on the performance.now() clock. */
function useRevealed(count: number, startsAt: number): number {
  const [, setRevealed] = useState(0)
  useEffect(() => {
    if (count === 0) return
    const timer = setInterval(() => {
      const revealed = revealedCount(count, performance.now() - startsAt)
      setRevealed(revealed)
      if (revealed === count) clearInterval(timer)
    }, 30)
    return () => clearInterval(timer)
  }, [count, startsAt])
  // Not the state, which would be out of date for a moment after the next number has ended.
  return revealedCount(count, performance.now() - startsAt)
}

export const playerCount = ({ members }: PublicLobby) =>
  members.filter(({ role, away }) => role === 'player' && !away).length

/** The bar that shrinks until time runs out, also for someone who sees the number later. */
function TimeLeft({ shownAt }: { shownAt: number }) {
  // Only once, because a new delay would move an animation that is already running.
  const [delay] = useState(() => Math.min(0, Math.round(shownAt - performance.now())))
  return (
    <div className="speed-bonus" aria-hidden="true">
      <div style={{ animationDuration: `${ANSWER_LIMIT_MS}ms`, animationDelay: `${delay}ms` }} />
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
        {shown.map(({ id, name, points, hasAnswered }) => (
          <li key={id} className={id === youId ? 'own' : undefined}>
            <span>{name}</span> <b>{points}</b>
            {hasAnswered && <Answered />}
          </li>
        ))}
      </ol>
      <span className="quiet">{t.duel.firstTo(duel.target)}</span>
    </div>
  )
}

function Answered() {
  const t = useText()
  return (
    <>
      <CheckIcon size={12} />
      <span className="visually-hidden">{t.duel.answered}</span>
    </>
  )
}

/** A longer duel shows only its newest numbers, or its rows would have different heights. */
const MARKS_SHOWN = 10

const boardClass = (rows: number) => (rows > 8 ? 'leaderboard many' : 'leaderboard')

/** Everyone's points and how each number went, the leader first. */
function DuelBoard({ duel, youId }: { duel: DuelState; youId: string }) {
  const t = useText()
  return (
    <ol className={boardClass(duel.standings.length)} aria-label={t.duel.standings}>
      {rankedDuelists(duel).map(({ id, name, rank, points, marks, hasAnswered, quit }) => (
        <li key={id} className={id === youId ? 'own' : undefined} aria-current={id === youId}>
          <span className="rank">{rank}</span>
          <span className="racer">
            <b>{name}</b> <small>{quit ? t.quitGame : hasAnswered && <Answered />}</small>
          </span>
          <DuelMarks marks={marks} />
          <b className="racer-score">{points}</b>
        </li>
      ))}
    </ol>
  )
}

interface RevealProps {
  duel: DuelState
  /** The best first. */
  answers: readonly NumberAnswer[]
  /** How many are shown, from the last one up. */
  revealed: number
  youId: string
}

/** How everyone did on the last number. The names stay hidden until their turn, because the order says it all. */
function Reveal({ duel, answers, revealed, youId }: RevealProps) {
  const t = useText()
  return (
    <ol className={`${boardClass(answers.length)} reveal`} aria-label={t.duel.lastNumber}>
      {answers.map(({ id, mark, ms }, i) => {
        const standing = duel.standings.find((one) => one.id === id)
        if (!standing || i < answers.length - revealed) {
          return (
            <li key={id} className="secret" aria-hidden="true">
              <span className="rank">?</span>
              <span className="racer">
                <b>&nbsp;</b>
              </span>
              <DuelMarks marks={[]} />
              <b className="racer-score">&nbsp;</b>
            </li>
          )
        }
        const time = ms === undefined ? t.duel.noAnswer : `${decimal(t, ms / 1000)} s`
        return (
          <li
            key={id}
            className={[mark === 'fast' && 'best', id === youId && 'own'].filter(Boolean).join(' ') || undefined}
            aria-current={id === youId}
          >
            <span className="run rank">
              <MarkIcon mark={mark} />
            </span>
            <span className="racer">
              <b>{standing.name}</b>{' '}
              <small>{mark === 'retried' && ms !== undefined ? `${t.duel.wrong} · ${time}` : time}</small>
            </span>
            <DuelMarks marks={standing.marks} />
            <b className="racer-score">{standing.points}</b>
          </li>
        )
      })}
    </ol>
  )
}

function DuelMarks({ marks }: { marks: readonly Mark[] }) {
  return (
    <span className="run racer-marks">
      <Squares marks={marks.slice(-MARKS_SHOWN)} />
    </span>
  )
}
