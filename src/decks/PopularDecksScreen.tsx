import { useEffect, useState } from 'react'
import type { Invitation } from '../share/links'
import { useText } from '../text/text'
import type { PickedDeck } from './deck'
import { parseDeckId } from './ids'
import { popularDecks } from './publishedDecks'
import type { PopularDeck } from './publishing'
import './MyDecks.css'

interface PopularDecksScreenProps {
  onOpenDeck: (invitation: Invitation) => void
  onBack: () => void
}

/** Lists the published decks in the page's language, most popular first. */
export function PopularDecksScreen({ onOpenDeck, onBack }: PopularDecksScreenProps) {
  const t = useText()
  const [decks, setDecks] = useState<PopularDeck[] | 'failed'>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true
    void popularDecks(t.locale).then((found) => {
      if (isCurrent) setDecks(found ?? 'failed')
    })
    return () => {
      isCurrent = false
    }
  }, [t.locale, attempt])

  return (
    <div className="column my-decks">
      <h1 className="title">{t.published.title}</h1>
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
          {decks.flatMap(({ id, ...counts }) => {
            const game = parseDeckId(id)
            if (game?.deck.kind !== 'picked') return []
            return (
              <li key={id}>
                <button type="button" onClick={() => onOpenDeck({ ...game, isPublished: true })}>
                  <span>
                    <b>{t.numbers(game.deck.challenges.length)}</b>
                    <br />
                    <small>{t.published.digits(...digitRange(game.deck))}</small>
                  </span>{' '}
                  <small>{t.published.shortCounts(counts)}</small>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <button type="button" className="button text" onClick={onBack}>
        {t.back}
      </button>
    </div>
  )
}

/** How long the deck's shortest and longest numbers are. */
function digitRange({ challenges }: PickedDeck): [number, number] {
  const lengths = challenges.map(({ value }) => String(value).length)
  return [Math.min(...lengths), Math.max(...lengths)]
}
