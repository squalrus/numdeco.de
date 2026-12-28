import { useState, type FormEvent } from 'react'
import { dayOfSeed, formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { MAX_SEED } from '../decks/deck'
import { MODE_IDS, MODES, type ModeId } from '../game/modes'
import { ClockIcon, CrossIcon } from '../shell/icons'
import './Seed.css'

interface SeedScreenProps {
  onPlay: (seed: number, id: ModeId) => void
  onBack: () => void
}

const MODE_DETAILS: Record<ModeId, string> = { practice: '10 numbers', timeAttack: '90 seconds' }

/** Lets a player type in a seed to play its deck. */
export function SeedScreen({ onPlay, onBack }: SeedScreenProps) {
  const today = useToday()
  const [text, setText] = useState('')
  const [modeId, setModeId] = useState<ModeId>('practice')

  const seed = /^\d{1,10}$/.test(text) ? Number(text) : undefined
  const problem =
    text !== '' && seed === undefined
      ? 'Use digits only, 1 to 10 of them.'
      : seed !== undefined && seed > MAX_SEED
        ? `The highest seed is ${MAX_SEED}.`
        : undefined
  // The same seed gives other numbers in Time Attack, so only Practice can spoil a daily deck.
  const day = seed !== undefined && modeId === 'practice' ? dayOfSeed(seed) : undefined
  const opensOn = day !== undefined && day > today ? day : undefined
  const ready = seed !== undefined && !problem && !opensOn

  function submit(event: FormEvent) {
    event.preventDefault()
    if (ready) onPlay(seed, modeId)
  }

  return (
    <form className="column seed-form" onSubmit={submit}>
      <h1 className="title">Play a seed</h1>
      <label className="seed-field">
        Seed
        <input
          inputMode="numeric"
          autoComplete="off"
          maxLength={10}
          placeholder="e.g. 20261228"
          autoFocus
          value={text}
          onChange={(event) => setText(event.target.value.trim())}
          aria-invalid={problem !== undefined}
          aria-describedby="seed-help"
        />
      </label>
      <div id="seed-help" role="status">
        {problem ? (
          <p className="seed-problem">
            <CrossIcon size={14} />
            {problem}
          </p>
        ) : opensOn ? (
          <p className="seed-wait">
            <ClockIcon />
            This daily deck opens on {formatDay(opensOn, today)}
          </p>
        ) : (
          <p className="quiet">1 to 10 digits. The same seed and mode give the same numbers.</p>
        )}
      </div>
      <fieldset>
        <legend>Mode</legend>
        {MODE_IDS.map((id) => (
          <label key={id}>
            <input
              type="radio"
              name="mode"
              checked={id === modeId}
              onChange={() => setModeId(id)}
            />
            <span>
              <b>{MODES[id].name}</b>
              {MODE_DETAILS[id]}
            </span>
          </label>
        ))}
      </fieldset>
      <button type="submit" className="button primary" aria-disabled={!ready}>
        Play
      </button>
      <button type="button" className="button text" onClick={onBack}>
        Back
      </button>
    </form>
  )
}
