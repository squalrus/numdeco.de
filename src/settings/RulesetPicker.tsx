import { useRef, useState } from 'react'
import { numberToWords, RULESETS, type RulesetId } from '../numbers/numberToWords'
import { CheckIcon, DownIcon } from '../shell/icons'
import { readSetting, saveSetting } from './storage'
import './RulesetPicker.css'

const RULESET_KEY = 'ruleset'
const DEFAULT_RULESET: RulesetId = 'englishGermanRules'
const EXAMPLE = 21

/** In the order they are offered. */
const OFFERED: readonly RulesetId[] = ['englishGermanRules', 'german', 'englishStandard']
const PLANNED = ['Dansk', 'Français']

export function initialRuleset(): RulesetId {
  const saved = readSetting(RULESET_KEY)
  return saved !== null && Object.hasOwn(RULESETS, saved) ? (saved as RulesetId) : DEFAULT_RULESET
}

interface RulesetPickerProps {
  value: RulesetId
  onChange: (id: RulesetId) => void
}

/** Chooses the language of the numbers in a dialog, which has room for many more. */
export function RulesetPicker({ value, onChange }: RulesetPickerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [filter, setFilter] = useState('')
  const matches = (name: string) => name.toLowerCase().includes(filter.trim().toLowerCase())
  const offered = OFFERED.filter((id) => matches(RULESETS[id].name))
  const planned = PLANNED.filter(matches)
  const [long, short] = RULESETS[value].shortNames

  function choose(id: RulesetId) {
    dialog.current?.close()
    if (id === value) return
    saveSetting(RULESET_KEY, id)
    onChange(id)
  }

  return (
    <>
      <button
        type="button"
        className="ruleset-button"
        aria-haspopup="dialog"
        aria-label={`Number language: ${long}`}
        onClick={() => {
          setFilter('')
          dialog.current?.showModal()
        }}
      >
        <span className="long-name">{long}</span>
        <span className="short-name">{short}</span>
        <DownIcon />
      </button>
      <dialog
        ref={dialog}
        className="ruleset-dialog"
        aria-label="Number language"
        onClick={(event) => {
          // The dialog's own area is covered by its content, so this is a click beside it.
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="ruleset-content">
          <div className="ruleset-heading">
            <h2>Number language</h2>
            <button type="button" className="button text" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
          <input
            aria-label="Find a language"
            placeholder="Find a language"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
          <ul>
            {offered.map((id) => (
              <li key={id}>
                <button type="button" aria-current={id === value} onClick={() => choose(id)}>
                  <span>
                    <b>{RULESETS[id].name}</b>{' '}
                    <span lang={RULESETS[id].language}>{numberToWords(EXAMPLE, RULESETS[id])}</span> ={' '}
                    {EXAMPLE}
                  </span>
                  {id === value && <CheckIcon />}
                </button>
              </li>
            ))}
            {planned.map((name) => (
              <li key={name} className="planned-language">
                <b>{name}</b> Coming soon
              </li>
            ))}
            {offered.length + planned.length === 0 && (
              <li className="planned-language">No language matches.</li>
            )}
          </ul>
        </div>
      </dialog>
    </>
  )
}
