import { useEffect, useState, type CSSProperties } from 'react'
import { SegmentDisplay } from '../display/SegmentDisplay'
import type { Invitation } from '../share/links'
import { typeName } from '../results/DayGraph'
import { rulesetFor } from '../settings/RulesetPicker'
import { useText, type Text } from '../text/text'
import { dailyDeck, shortDay, type Day } from '../daily/daily'
import { DecksHeading, type DecksHeadingProps } from './DecksHeading'
import { deckId, formatDeckId, parseDeckId } from './ids'
import { FinishedCount, LikeCount } from './Likes'
import { popularDecks } from './publishedDecks'
import {
  LIKE_WEIGHT,
  PERIODS,
  POPULAR_TYPES,
  type ListedType,
  type Period,
  type PopularDay,
  type PopularDeck,
  type PopularType,
} from './publishing'
import './MyDecks.css'

/** How many decks the list of all types shows. */
const MAX_MIXED = 10
/** How many of those can be daily decks, which everyone plays, while there are others to show. */
const MAX_MIXED_DAILY = 3
/** Cards from this place on have the least width. */
const NARROWEST_PLACE = 15

interface PopularDecksScreenProps extends Pick<DecksHeadingProps, 'onOpen'> {
  today: Day
  onOpenDeck: (invitation: Invitation) => void
  onOpenDay: (day: Day) => void
}

/** Lists the listed decks in the page's language and the daily ones, most popular first. */
export function PopularDecksScreen({ today, onOpenDeck, onOpenDay, onOpen }: PopularDecksScreenProps) {
  const t = useText()
  const [decks, setDecks] = useState<(PopularDeck | PopularDay)[] | 'failed'>()
  const [type, setType] = useState<PopularType>('all')
  const [period, setPeriod] = useState<Period>('all')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true
    void popularDecks(t.locale, type, period).then((found) => {
      if (isCurrent) setDecks(found?.filter((deck) => canOpen(deck, today)) ?? 'failed')
    })
    return () => {
      isCurrent = false
    }
  }, [t.locale, type, period, today, attempt])

  return (
    <div className="column my-decks">
      <DecksHeading current="popularDecks" onOpen={onOpen} />
      <Filter
        name={t.published.type}
        options={POPULAR_TYPES}
        value={type}
        label={(type) => popularTypeName(t, type)}
        corner={(type) => type}
        onChange={(type) => {
          setDecks(undefined)
          setType(type)
        }}
      />
      <Filter
        name={t.published.period}
        options={PERIODS}
        value={period}
        label={(period) => t.published.periods[period]}
        onChange={(period) => {
          setDecks(undefined)
          setPeriod(period)
        }}
      />
      <div role="status">
        {decks === undefined && <p className="quiet">{t.published.loading}</p>}
        {decks === 'failed' && <p>{t.published.noList}</p>}
        {decks?.length === 0 && <p className="quiet">{t.published.none}</p>}
      </div>
      {decks === 'failed' && (
        <button
          type="button"
          className="button"
          onClick={() => {
            setDecks(undefined)
            setAttempt(attempt + 1)
          }}
        >
          {t.tryAgain}
        </button>
      )}
      {Array.isArray(decks) && decks.length > 0 && (
        <ol className="popular-list">
          {(type === 'all' ? mixed(decks) : decks).map((deck, i) => (
            <PopularItem
              key={'day' in deck ? deck.day : deck.id}
              deck={deck}
              place={i + 1}
              expansion={expansionOf(decks, decks.indexOf(deck))}
              onOpenDeck={onOpenDeck}
              onOpenDay={onOpenDay}
            />
          ))}
        </ol>
      )}
    </div>
  )
}

/** The most popular of all types, without letting daily decks crowd out the others. */
function mixed(decks: readonly (PopularDeck | PopularDay)[]): (PopularDeck | PopularDay)[] {
  const others = decks.filter((deck) => !('day' in deck)).length
  const days = decks.filter((deck) => 'day' in deck).slice(0, Math.max(MAX_MIXED_DAILY, MAX_MIXED - others))
  return decks.filter((deck) => !('day' in deck) || days.includes(deck)).slice(0, MAX_MIXED)
}

/** What the server sorts the list by. */
function popularity(deck: PopularDeck | PopularDay): number {
  if (deck.recent !== undefined) return deck.recent
  // An older server doesn't send finished daily decks.
  return (deck.completed ?? 0) + LIKE_WEIGHT * deck.likes
}

/**
 * How much wider than the least a deck's card is, from 0 to 1: how far its popularity is from that
 * of the narrowest place to the first's. In a shorter list, it's measured from zero.
 */
function expansionOf(decks: readonly (PopularDeck | PopularDay)[], index: number): number {
  if (index >= NARROWEST_PLACE - 1) return 0
  const narrowest = decks[NARROWEST_PLACE - 1]
  const least = narrowest ? popularity(narrowest) : 0
  const most = popularity(decks[0]!)
  // Equally popular decks are equally wide.
  return most > least ? (popularity(decks[index]!) - least) / (most - least) : 1
}

/** Leaves out decks from a newer version, and daily ones that aren't open here yet. */
function canOpen(deck: PopularDeck | PopularDay, today: Day): boolean {
  return 'day' in deck ? deck.day <= today : parseDeckId(deck.id) !== undefined
}

interface FilterProps<Option extends string> {
  name: string
  options: readonly Option[]
  value: Option
  label: (option: Option) => string
  /** The type whose colour the button has in its corner, as on the cards. */
  corner?: (option: Option) => PopularType
  /** Only called for another option. */
  onChange: (option: Option) => void
}

function Filter<Option extends string>({ name, options, value, label, corner, onChange }: FilterProps<Option>) {
  return (
    <div className="deck-filter" role="group" aria-label={name}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => {
            if (option !== value) onChange(option)
          }}
        >
          {corner && <span className={`type-corner ${corner(option)}`} aria-hidden="true" />}
          {label(option)}
        </button>
      ))}
    </div>
  )
}

function popularTypeName(t: Text, type: PopularType): string {
  if (type === 'all') return t.published.allTypes
  return type === 'picked' ? t.published.builtDecks : typeName(t, type)
}

interface PopularItemProps extends Pick<PopularDecksScreenProps, 'onOpenDeck' | 'onOpenDay'> {
  deck: PopularDeck | PopularDay
  place: number
  expansion: number
}

/** For a shorter period, it shows only the likes given in it, which is what the list is sorted by. */
function PopularItem({ deck, place, expansion, onOpenDeck, onOpenDay }: PopularItemProps) {
  const t = useText()
  if ('day' in deck) {
    const { day, recent, ...counts } = deck
    const daily = dailyDeck(day, rulesetFor(t.locale))
    return (
      <Item
        place={place}
        expansion={expansion}
        type="daily"
        id={deckId(daily, 'practice')}
        detail={shortDay(t, day)}
        counts={recent === undefined ? counts : { likes: recent }}
        onOpen={() => onOpenDay(day)}
      />
    )
  }
  const { id, recent, ...counts } = deck
  const game = parseDeckId(id)
  if (!game) return null
  return (
    <Item
      place={place}
      expansion={expansion}
      type={game.deck.kind === 'picked' ? 'picked' : game.modeId}
      id={id}
      detail={game.deck.kind === 'picked' ? t.numbers(game.deck.challenges.length) : undefined}
      counts={recent === undefined ? counts : { likes: recent }}
      onOpen={() => onOpenDeck({ ...game, isListed: true })}
    />
  )
}

interface ItemProps {
  place: number
  expansion: number
  type: 'daily' | ListedType
  id: string
  /** What else tells it apart from others of its type. */
  detail?: string
  counts: { completed?: number; likes: number }
  onOpen: () => void
}

function Item({ place, expansion, type, id, detail, counts: { completed, likes }, onOpen }: ItemProps) {
  const t = useText()
  return (
    <li style={{ '--expansion': expansion } as CSSProperties}>
      <button type="button" onClick={onOpen}>
        <span className={`type-corner ${type}`} aria-hidden="true" />
        {/* Screen readers already say the place in the list. */}
        <span className="place" aria-hidden="true">
          <SegmentDisplay digits={String(place)} spoken="" />
        </span>
        <span className="deck-title">
          <b>{popularTypeName(t, type)}</b>
          <br />
          <small>
            {shortId(id)}
            {detail !== undefined && ` · ${detail}`}
          </small>
        </span>{' '}
        <span className="counts">
          <LikeCount likes={likes} />{' '}
          {completed !== undefined && <FinishedCount finished={completed} />}
        </span>
      </button>
    </li>
  )
}

/** A hand-picked deck's ID can have hundreds of characters, so only its start is shown. */
function shortId(id: string): string {
  return id.length > 8 ? `${id.slice(0, 4)}…` : formatDeckId(id)
}
