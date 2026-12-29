import { Squares } from '../results/RunPattern'
import { CheckIcon } from '../shell/icons'
import { useText } from '../text/text'
import { ranked, type Standing } from './race'

interface LeaderboardProps {
  standings: readonly Standing[]
  youId?: string
  /** How many numbers there are, unless only the clock ends the game. */
  total?: number
}

/** A longer game shows only its newest numbers, or its rows would have different heights. */
const MARKS_SHOWN = 10

/** Everyone in a race, best first, with how each number went. */
export function Leaderboard({ standings, youId, total }: LeaderboardProps) {
  const t = useText()
  return (
    <ol className={standings.length > 8 ? 'leaderboard many' : 'leaderboard'} aria-label={t.race.leaderboard}>
      {ranked(standings).map(({ id, name, rank, score, marks, finishedAt, quit }) => (
        <li key={id} className={id === youId ? 'own' : undefined} aria-current={id === youId}>
          <span className="rank">{rank}</span>
          <span className="racer">
            <b>{name}</b>{' '}
            <small>
              {total === undefined ? t.numbers(marks.length) : `${marks.length} / ${total}`}
              {quit ? ` · ${t.quitGame}` : finishedAt !== undefined && <CheckIcon size={12} />}
            </small>
          </span>
          <span className="run racer-marks">
            <Squares marks={marks.slice(-MARKS_SHOWN)} />
          </span>
          <b className="racer-score">{score}</b>
        </li>
      ))}
    </ol>
  )
}

const LEADERS = 3

/** The first few and the player's own place, small enough to show while playing. */
export function Leaders({ standings, youId }: Pick<LeaderboardProps, 'standings' | 'youId'>) {
  const t = useText()
  const shown = ranked(standings).filter(({ id }, i) => i < LEADERS || id === youId)
  return (
    <ol className="leaders" aria-label={t.race.leaderboard}>
      {shown.map(({ id, name, rank, score }) => (
        <li key={id} className={id === youId ? 'own' : undefined}>
          {rank} <span>{name}</span> <b>{score}</b>
        </li>
      ))}
    </ol>
  )
}
