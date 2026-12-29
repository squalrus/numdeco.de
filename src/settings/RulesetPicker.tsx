import { useRef, useState } from 'react'
import { numberToWords, RULESETS, type RulesetId } from '../numbers/numberToWords'
import { CheckIcon, DownIcon } from '../shell/icons'
import { useText } from '../text/text'
import { readSetting, saveSetting } from './storage'
import './RulesetPicker.css'

const RULESET_KEY = 'ruleset'
const DEFAULT_RULESET: RulesetId = 'englishGermanRules'
const EXAMPLE = 21

/** In the order they are offered. */
const OFFERED: readonly RulesetId[] = ['englishGermanRules', 'german', 'englishStandard']
const PLANNED = ['Dansk', 'Français']

/** The player's saved choice, or the best guess until they make one. */
export function initialRuleset(): RulesetId {
  const saved = readSetting(RULESET_KEY)
  if (saved !== null && Object.hasOwn(RULESETS, saved)) return saved as RulesetId
  return prefersGerman(navigator.languages) ? 'german' : DEFAULT_RULESET
}

/** Whether German comes before English in the languages a browser asks for. */
export function prefersGerman(languages: readonly string[]): boolean {
  return languages.map((tag) => tag.toLowerCase().split('-')[0]).find((tag) => tag === 'de' || tag === 'en') === 'de'
}

interface RulesetPickerProps {
  value: RulesetId
  onChange: (id: RulesetId) => void
}

/** Chooses the language of the numbers, and of the interface with it, in a dialog, which has room for many more. */
export function RulesetPicker({ value, onChange }: RulesetPickerProps) {
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const [filter, setFilter] = useState('')
  const matches = (name: string) => name.toLowerCase().includes(filter.trim().toLowerCase())
  const offered = OFFERED.filter((id) => matches(RULESETS[id].name))
  const planned = PLANNED.filter(matches)
  const [long, short] = RULESETS[value].shortNames

  function choose(id: RulesetId) {
    dialog.current?.close()
    saveSetting(RULESET_KEY, id)
    onChange(id)
  }

  return (
    <>
      <button
        type="button"
        className="ruleset-button"
        aria-haspopup="dialog"
        aria-label={t.picker.button(long)}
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
        aria-label={t.picker.title}
        onClick={(event) => {
          // The dialog's own area is covered by its content, so this is a click beside it.
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="ruleset-content">
          <div className="ruleset-heading">
            <h2>{t.picker.title}</h2>
            <button type="button" className="button text" onClick={() => dialog.current?.close()}>
              {t.close}
            </button>
          </div>
          <input
            aria-label={t.picker.find}
            placeholder={t.picker.find}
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
                <b>{name}</b> {t.comingSoon}
              </li>
            ))}
            {offered.length + planned.length === 0 && (
              <li className="planned-language">{t.picker.none}</li>
            )}
          </ul>
        </div>
      </dialog>
    </>
  )
}
