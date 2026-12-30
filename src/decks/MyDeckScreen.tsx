import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { RulesetId } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import { ShareButton } from '../share/ShareButton'
import { deckText } from '../share/shareText'
import { CrossIcon, DownIcon, UpIcon } from '../shell/icons'
import { useText } from '../text/text'
import { NumberText } from './NumberText'
import { BackButton } from '../shell/BackButton'
import { MAX_PICKED, type Challenge } from './deck'
import { DeckIdLabel } from './DeckIdLabel'
import { deckId, type DeckInMode } from './ids'
import { builtChallenges, deleteMyDeck, myDecks, saveMyDeck, type MyDeck } from './myDecks'
import { DeckName } from './DeckName'
import { PublishDeck } from './PublishedDeck'
import { isOwnPublished, takeDownDeck } from './publishedDecks'
import { TypeNumber } from './TypeNumber'
import './MyDecks.css'

interface MyDeckScreenProps {
  /** Which of the player's decks to show. One that isn't saved yet starts empty. */
  deckKey: number
  /** For typed numbers, unless the deck already has some in another ruleset. */
  rulesetId: RulesetId
  /** Called when the deck's numbers change, and so its ID. */
  onChange: (mine: MyDeck) => void
  /** Starts at once. */
  onPlay: (game: DeckInMode) => void
  onBack: () => void
}

/** Shows one of the player's decks, to rename, change, play or share. Changes are saved at once. */
export function MyDeckScreen({ deckKey, rulesetId, onChange, onPlay, onBack }: MyDeckScreenProps) {
  const t = useText()
  const list = useRef<HTMLOListElement>(null)
  const [mine, setMine] = useState<MyDeck>(
    () =>
      myDecks().find(({ key }) => key === deckKey) ?? {
        key: deckKey,
        name: t.myDecks.newName(deckKey),
        deck: { kind: 'picked', challenges: [] },
        modeId: 'practice',
      },
  )
  const [deleting, setDeleting] = useState(false)
  const [isFailed, setIsFailed] = useState(false)
  const { deck, modeId } = mine
  const idOf = ({ deck, modeId }: MyDeck) =>
    deck.kind === 'picked' && deck.challenges.length === 0 ? undefined : deckId(deck, modeId)
  const id = idOf(mine)
  const [isOwn, setIsOwn] = useState(() => id !== undefined && isOwnPublished(id))
  // The counts belong to these numbers, so a published deck has to be taken down first.
  const canChange = !isOwn
  const challenges = builtChallenges(mine)
  // A new deck isn't saved until it has a number.
  const isEmpty = challenges.length === 0

  function setChallenges(next: readonly Challenge[]) {
    const changed: MyDeck = { ...mine, deck: { kind: 'picked', challenges: next } }
    saveMyDeck(changed)
    setMine(changed)
    setDeleting(false)
    const id = idOf(changed)
    setIsOwn(id !== undefined && isOwnPublished(id))
    onChange(changed)
  }

  function move(from: number, to: number) {
    const next = [...challenges]
    next.splice(to, 0, ...next.splice(from, 1))
    flushSync(() => setChallenges(next))
    // Follows the number, so pressing the same key again moves it on. At either end, that button is off.
    const buttons = list.current?.children[to]?.querySelectorAll<HTMLButtonElement>('.move:not(:disabled)')
    buttons?.[to > from ? buttons.length - 1 : 0]?.focus()
  }

  async function remove() {
    if (!deleting) return setDeleting(true)
    // Only this screen can take it down, so the deck stays until that has worked.
    if (id !== undefined && isOwn && !(await takeDownDeck(id))) {
      setDeleting(false)
      return setIsFailed(true)
    }
    deleteMyDeck(mine)
    onBack()
  }

  return (
    <div className="column my-deck">
      <h1 className="title">{mine.name}</h1>
      <DeckName mine={mine} onChange={setMine} />
      {canChange &&
        (challenges.length < MAX_PICKED ? (
          <TypeNumber
            rulesetId={challenges[0]?.rulesetId ?? rulesetId}
            challenges={challenges}
            onAdd={(challenge) => setChallenges([...challenges, challenge])}
          />
        ) : (
          <p className="quiet">{t.myDecks.full(MAX_PICKED)}</p>
        ))}
      {isOwn && <p className="quiet">{t.published.locked}</p>}
      {!isEmpty && (
        <>
          <h2>{t.numbers(challenges.length)}</h2>
          <ol ref={list} className="numbers">
            {challenges.map((challenge, i) => (
              <li key={i}>
                <NumberText challenge={challenge} />
                {canChange && (
                  <span className="number-tools">
                    <button
                      type="button"
                      className="small-button move"
                      aria-label={t.myDecks.moveUp(challenge.value)}
                      disabled={i === 0}
                      onClick={() => move(i, i - 1)}
                    >
                      <UpIcon />
                    </button>
                    <button
                      type="button"
                      className="small-button move"
                      aria-label={t.myDecks.moveDown(challenge.value)}
                      disabled={i === challenges.length - 1}
                      onClick={() => move(i, i + 1)}
                    >
                      <DownIcon />
                    </button>
                    <button
                      type="button"
                      className="small-button"
                      aria-label={t.myDecks.remove(challenge.value)}
                      onClick={() => setChallenges(challenges.filter((_, other) => other !== i))}
                    >
                      <CrossIcon size={14} />
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
      {!isEmpty && (
        <>
          <button type="button" className="button primary" onClick={() => onPlay({ deck, modeId })}>
            {t.play}
          </button>
          <ShareButton
            // Its "Copied" is only true for the deck as it was.
            key={deckId(deck, modeId)}
            className="button"
            link={deckLink(window.location.origin, deck, modeId, 0)}
            message={deckText(t, deck, modeId)}
          >
            {t.myDecks.share}
          </ShareButton>
          <PublishDeck
            // Starts afresh for changed numbers. ShareButton beside it already has the plain ID as its key.
            key={`publish-${id}`}
            deck={deck}
            modeId={modeId}
            isOwn={isOwn}
            onChange={() => {
              setIsOwn(id !== undefined && isOwnPublished(id))
              setIsFailed(false)
              // The address says whether the deck is published.
              onChange(mine)
            }}
          />
          {isFailed && (
            <p className="problem" role="alert">
              {t.published.problems.failed}
            </p>
          )}
          <DeckIdLabel deck={deck} modeId={modeId} />
          <button type="button" className="button text" onClick={remove}>
            {deleting ? t.myDecks.reallyDelete : t.myDecks.delete}
          </button>
        </>
      )}
      <BackButton onClick={onBack} />
    </div>
  )
}
