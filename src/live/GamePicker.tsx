import { dailyDeck, dayOfDeck } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { generateDeck } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { ModeCard } from '../game/ModeCard'
import { MODE_IDS, MODES, type ModeId } from '../game/modes'
import { modeLength, ModeSign } from '../game/ModeSign'
import { rulesetFor } from '../settings/RulesetPicker'
import { DuelIcon } from '../shell/icons'
import { useText } from '../text/text'
import { DEFAULT_TARGET, TARGETS, type DuelSettings } from './duel'

interface GamePickerProps {
  /** The chosen deck. Missing while a duel is chosen. */
  current?: DeckInMode
  duel?: DuelSettings
  onPick: (game: DeckInMode) => void
  onPickDuel: (duel: DuelSettings) => void
}

/** Lets the host choose what everyone plays: a new deck in any mode, today's deck, or a duel. */
export function GamePicker({ current, duel, onPick, onPickDuel }: GamePickerProps) {
  const t = useText()
  const today = useToday()
  const rulesetId = rulesetFor(t.locale)
  const day = current?.modeId === 'practice' ? dayOfDeck(current.deck) : undefined
  const isNew = (modeId: ModeId) => current?.modeId === modeId && day === undefined
  const choice = (isChosen: boolean) => ({ isChosen, action: isChosen ? t.lobby.chosen : t.lobby.choose })

  return (
    <div className="modes game-picker" role="group" aria-labelledby="picker-title">
      {MODE_IDS.map((modeId) => (
        <ModeCard
          key={modeId}
          sign={<ModeSign id={modeId} />}
          name={t.modes[modeId]}
          length={modeLength(t, modeId)}
          {...choice(isNew(modeId))}
          onClick={() => onPick({ deck: generateDeck({ ...MODES[modeId].settings, rulesetId }), modeId })}
        />
      ))}
      <ModeCard
        sign={<SegmentDisplay digits={String(Number(today.slice(8)))} />}
        name={t.dailyDeck}
        length={modeLength(t, 'practice')}
        {...choice(day === today)}
        onClick={() => onPick({ deck: dailyDeck(today, rulesetId), modeId: 'practice' })}
      />
      <ModeCard
        sign={<DuelIcon />}
        name={t.modes.duel}
        length={t.duel.firstToAny(TARGETS[0], TARGETS.at(-1)!)}
        {...choice(duel !== undefined)}
        onClick={() => onPickDuel(duel ?? { target: DEFAULT_TARGET, rulesetId })}
      />
    </div>
  )
}
