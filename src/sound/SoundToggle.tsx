import { useState } from 'react'
import { SoundIcon } from '../shell/icons'
import { useText } from '../text/text'
import { isSoundOn, playSound, saveSoundOn } from './sounds'

/** Turns sound on or off, and remembers it. */
export function SoundToggle() {
  const t = useText()
  const [on, setOn] = useState(isSoundOn)
  const label = on ? t.sound.off : t.sound.on

  return (
    <button
      type="button"
      className="button text sound-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        saveSoundOn(!on)
        setOn(!on)
        playSound('key')
      }}
      // A mouse click must not take focus, or the next Enter would toggle again instead of submitting.
      onMouseDown={(event) => event.preventDefault()}
    >
      <SoundIcon on={on} />
    </button>
  )
}
