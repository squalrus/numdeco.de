import type { ReactNode } from 'react'
import { dayOfDeck, shortMonth, shortWeekday, type Day } from '../daily/daily'
import type { Deck } from '../decks/deck'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { modeLength, ModeSign } from '../game/ModeSign'
import { MODES, type ModeId } from '../game/modes'
import { decimal, useText } from '../text/text'
import { recordedGrade, type RecordedResult } from './results'
import { RunPattern } from './RunPattern'
import './ScoreSummary.css'

/** Three digits without a lit segment, where a score will be. */
const UNLIT = '   '

interface ScoreSummaryProps {
  /** Left out for a mode, which makes a new deck once the game starts. */
  deck?: Deck
  modeId: ModeId
  /** Left out for a deck that hasn't been played. */
  result?: RecordedResult
  scoreToBeat?: number
  /** Goes below the score. */
  note?: ReactNode
  /** For a card of its own, with a wider score and a key to the squares. */
  isLarge?: boolean
}

/**
 * How a game of a deck went: its day or length, the score, the facts and a square for each number.
 * Before it's played, only the first row, with the score to beat if there is one.
 */
export function ScoreSummary({ deck, modeId, result, scoreToBeat, note, isLarge = false }: ScoreSummaryProps) {
  const t = useText()
  const details = result?.details
  const score = result?.score ?? scoreToBeat
  const day = deck && modeId === 'practice' ? dayOfDeck(deck) : undefined
  const rounds = deck?.kind === 'picked' ? deck.challenges.length : undefined
  const grade = deck && result && recordedGrade({ deck, modeId }, result)
  const scoreName = result ? t.start.yourScore : score === undefined ? t.share.notPlayed : t.share.scoreToBeat
  const hasClock = 'timeLimit' in MODES[modeId].limits
  return (
    <div className={isLarge ? 'score-summary large' : 'score-summary'}>
      <div className="summary-top">
        {day === undefined ? (
          <div className="summary-part summary-sign" aria-hidden="true">
            <ModeSign id={modeId} rounds={rounds} />
            {modeLength(t, modeId, rounds)}
          </div>
        ) : (
          <DaySign day={day} />
        )}
        <div className="summary-part summary-score">
          <SegmentDisplay digits={score === undefined ? UNLIT : String(score)} spoken={`${scoreName} ${score ?? ''}`.trim()} />
          <span aria-hidden="true">{scoreName}</span>
        </div>
      </div>
      {note}
      {result && (details || scoreToBeat !== undefined) && (
        <dl>
          {details &&
            // The time means little if there was a limit, or the player stopped early.
            (hasClock || details.quit ? (
              <Fact name={t.result.numbers} value={String(details.marks.length)} />
            ) : (
              <Fact name={t.result.time} value={`${decimal(t, details.ms / 1000)} s`} />
            ))}
          {details && <Fact name={t.result.accuracy} value={`${details.accuracy}%`} />}
          {grade && <Fact name={t.result.grade} value={grade} />}
          {scoreToBeat !== undefined && <Fact name={t.result.toBeat} value={String(scoreToBeat)} />}
        </dl>
      )}
      {details && <RunPattern marks={details.marks} hasKey={isLarge} />}
    </div>
  )
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  )
}

/** A daily deck's date, like a page of a calendar. */
export function DaySign({ day }: { day: Day }) {
  const t = useText()
  return (
    <div className="summary-part summary-sign" aria-hidden="true">
      <SegmentDisplay digits={String(Number(day.slice(8)))} />
      {shortWeekday(t, day)} · {shortMonth(t, day)}
    </div>
  )
}
