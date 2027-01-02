import { dayState } from '../daily/daily'
import type { DayCounts } from '../daily/dayCounts'
import { SegmentDisplay } from '../display/SegmentDisplay'
import type { Mark } from '../game/game'
import type { Grade } from '../game/grade'
import { FinishedIcon, LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import type { PlayType } from './plays'
import { countsOf, MarkIcon } from './RunPattern'
import './PlayedTile.css'

export interface PlayedTileProps {
  type: PlayType
  /** The game, or its day. */
  title: string
  /** As shown, such as "987" or a duel's "5:3". Left out for a deck that hasn't been played. */
  score?: string
  grade?: Grade
  marks?: readonly Mark[]
  /** Time and accuracy, or how a duel ended. */
  facts?: string
  /** How many played and liked a daily deck. Takes the place of the facts once it's known. */
  everyone?: DayCounts
  liked?: boolean
  isReplay?: boolean
  isQuit?: boolean
  isToday?: boolean
  /** A personal best. */
  isBest?: boolean
  /** Left out if there's no deck to open. */
  onClick?: () => void
}

/** A game and how it went, small enough for two in a row on a phone. */
export function PlayedTile({ type, title, score, grade, marks = [], facts, everyone, liked = false, isReplay = false, isQuit = false, isToday = false, isBest = false, onClick }: PlayedTileProps) {
  const t = useText()
  const hasPlayed = score !== undefined
  const tags = [isReplay && t.stats.replay, isQuit && t.quitGame].filter(Boolean).join(' · ')
  const state = hasPlayed ? isBest && 'is-best' : isToday ? 'is-today' : 'is-missed'
  const className = state ? `played-tile ${state}` : 'played-tile'
  const label = [
    title,
    hasPlayed ? `${score.replace(':', ' : ')} ${t.pointsUnit}` : dayState(t, undefined, isToday),
    grade && `${t.result.grade} ${grade}`,
    ...countsOf(marks).map(([mark, count]) => `${count} ${t.marks[mark]}`),
    facts,
    everyone && t.likes.played(everyone.completed, hasPlayed),
    everyone && t.likes.count(everyone.likes, liked),
    tags,
  ]
    .filter(Boolean)
    .join(', ')
  const content = (
    <>
      <span className={`type-corner ${type}`} />
      <b className="played-title">{title}</b>
      <span className="played-score">
        {hasPlayed ? <SegmentDisplay digits={score} /> : isToday ? t.play : '–'}
        {grade && <span className="played-grade">{grade}</span>}
      </span>
      <TileSquares marks={marks} />
      <span className="played-foot">
        {everyone ? (
          <>
            <span className={hasPlayed ? 'own' : undefined}>
              <FinishedIcon size={12} on={hasPlayed} /> {everyone.completed.toLocaleString(t.locale)}
            </span>
            <span className={liked ? 'own' : undefined}>
              <LikeIcon size={12} on={liked} /> {everyone.likes.toLocaleString(t.locale)}
            </span>
          </>
        ) : (
          facts && <span>{facts}</span>
        )}
        {tags && <span className="played-tag">{tags}</span>}
      </span>
    </>
  )
  return onClick ? (
    <button type="button" className={className} aria-label={label} onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className={className} role="img" aria-label={label}>
      {content}
    </div>
  )
}

/** The most squares of each size. The rest are tiny. */
const MOST_LARGE = 10
const MOST_MEDIUM = 40
const MOST_SMALL = 96

/**
 * A square for each number. Up to ten, as in a daily deck, are large enough for the marks' own shapes.
 * More get smaller and wrap, in steps that all keep the same height.
 */
function TileSquares({ marks }: { marks: readonly Mark[] }) {
  const { length } = marks
  const size = length <= MOST_LARGE ? 'large' : length <= MOST_MEDIUM ? 'medium' : length <= MOST_SMALL ? 'small' : 'tiny'
  return (
    <span className={`played-squares ${size}`}>
      {marks.map((mark, i) => (size === 'large' ? <MarkIcon key={i} mark={mark} /> : <i key={i} className={mark} />))}
    </span>
  )
}
