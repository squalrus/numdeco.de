import { RULESETS, type RulesetId } from '../numbers/numberToWords'
import { readSetting, saveSetting } from './storage'

const RULESET_KEY = 'ruleset'
const DEFAULT_RULESET: RulesetId = 'englishGermanRules'

export function initialRuleset(): RulesetId {
  const saved = readSetting(RULESET_KEY)
  return saved !== null && Object.hasOwn(RULESETS, saved) ? (saved as RulesetId) : DEFAULT_RULESET
}

interface RulesetSelectProps {
  value: RulesetId
  onChange: (id: RulesetId) => void
}

export function RulesetSelect({ value, onChange }: RulesetSelectProps) {
  return (
    <select
      className="ruleset-select"
      aria-label="Number language"
      value={value}
      onChange={(event) => {
        const id = event.target.value as RulesetId
        saveSetting(RULESET_KEY, id)
        onChange(id)
      }}
    >
      {Object.entries(RULESETS).map(([id, ruleset]) => (
        <option key={id} value={id}>
          {ruleset.name}
        </option>
      ))}
    </select>
  )
}
