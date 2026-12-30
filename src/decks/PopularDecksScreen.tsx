import { useEffect, useState } from 'react'
import type { Invitation } from '../share/links'
import { typeName } from '../results/DayGraph'
import { rulesetFor } from '../settings/RulesetPicker'
import { useText, type Text } from '../text/text'
import { dailyDeck, type Day } from '../daily/daily'
import { gameTitle } from '../game/titles'
import type { PickedDeck } from './deck'
import { DecksHeading, type DecksHeadingProps } from './DecksHeading'
import { formatDeckId, parseDeckId } from './ids'
import { popularDecks } from './publishedDecks'
import {
  PERIODS,
  POPULAR_TYPES,
  type Period,
  type PopularDay,
  type PopularDeck,
  type PopularType,
} from './publishing'
import './MyDecks.css'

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
      if (isCurrent) setDecks(found?.filter((deck) => !('day' in deck) || deck.day <= today) ?? 'failed')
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
        <ul>
          {decks.map((deck) => (
            <PopularItem
              key={'day' in deck ? deck.day : deck.id}
              deck={deck}
              onOpenDeck={onOpenDeck}
              onOpenDay={onOpenDay}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

interface FilterProps<Option extends string> {
  name: string
  options: readonly Option[]
  value: Option
  label: (option: Option) => string
  /** Only called for another option. */
  onChange: (option: Option) => void
}

function Filter<Option extends string>({ name, options, value, label, onChange }: FilterProps<Option>) {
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
}

/** For a shorter period, it shows only the likes given in it, which is what the list is sorted by. */
function PopularItem({ deck, onOpenDeck, onOpenDay }: PopularItemProps) {
  const t = useText()
  if ('day' in deck) {
    const { day, likes, recent = likes } = deck
    const title = gameTitle(t, dailyDeck(day, rulesetFor(t.locale)), 'practice')
    return <Item title={title} counts={[t.published.dayLikes(recent)]} onOpen={() => onOpenDay(day)} />
  }
  const { id, recent, ...counts } = deck
  const game = parseDeckId(id)
  // From a newer version.
  if (!game) return null
  return (
    <Item
      title={game.deck.kind === 'picked' ? t.numbers(game.deck.challenges.length) : t.modes[game.modeId]}
      detail={game.deck.kind === 'picked' ? t.published.digits(...digitRange(game.deck)) : formatDeckId(id)}
      counts={recent === undefined ? t.published.shortCounts(counts) : [t.published.dayLikes(recent)]}
      onOpen={() => onOpenDeck({ ...game, isListed: true })}
    />
  )
}

interface ItemProps {
  title: string
  detail?: string
  counts: readonly string[]
  onOpen: () => void
}

function Item({ title, detail, counts, onOpen }: ItemProps) {
  return (
    <li>
      <button type="button" onClick={onOpen}>
        <span>
          <b>{title}</b>
          {detail !== undefined && (
            <>
              <br />
              <small>{detail}</small>
            </>
          )}
        </span>{' '}
        <small className="counts">
          {counts.map((count) => (
            <span key={count}>{count} </span>
          ))}
        </small>
      </button>
    </li>
  )
}

/** How long the deck's shortest and longest numbers are. */
function digitRange({ challenges }: PickedDeck): [number, number] {
  const lengths = challenges.map(({ value }) => String(value).length)
  return [Math.min(...lengths), Math.max(...lengths)]
}
