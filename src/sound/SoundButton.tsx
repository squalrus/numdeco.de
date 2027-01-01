import { useState } from 'react'
import { Dialog } from '../shell/Dialog'
import { CheckIcon, SoundIcon } from '../shell/icons'
import { owns, usePurse } from '../store/coins'
import { Tile } from '../store/Tile'
import { useText } from '../text/text'
import { chooseSound, playSound, useSound } from './sounds'
import { SOUND_CHOICES } from './soundStyles'

interface SoundButtonProps {
  /** Shows it as a row of the menu, with its name and what it is now, instead of only a symbol. */
  inMenu?: boolean
}

/** Turns sound on or off or, once a sound has been bought, opens a dialog with all of the player's sounds. */
export function SoundButton({ inMenu = false }: SoundButtonProps) {
  const t = useText()
  const [isOpen, setIsOpen] = useState(false)
  const sound = useSound()
  const purse = usePurse()
  const hasChoice = purse.sounds.length > 0
  const isOn = sound !== 'off'
  const label = hasChoice ? t.sound.choose : isOn ? t.sound.off : t.sound.on

  return (
    <>
      <button
        type="button"
        className={inMenu ? undefined : 'header-button symbol'}
        aria-label={inMenu ? undefined : label}
        aria-haspopup={hasChoice ? 'dialog' : undefined}
        title={label}
        onClick={() => {
          if (hasChoice) return setIsOpen(true)
          chooseSound(isOn ? 'off' : 'on')
          playSound('key')
        }}
        // A mouse click must not take focus, or the next Enter would press this again instead of submitting.
        onMouseDown={(event) => event.preventDefault()}
      >
        <SoundIcon on={isOn} />
        {inMenu && (
          <>
            {t.sound.title} <span className="menu-value">{t.sound.names[sound]}</span>
          </>
        )}
      </button>
      {isOpen && (
        <Dialog title={t.sound.choose} onClosed={() => setIsOpen(false)}>
          {(close) => (
            <ul className="tiles">
              {SOUND_CHOICES.filter((id) => owns(purse, id)).map((id) => (
                <li key={id}>
                  <Tile
                    icon={<SoundIcon size={20} on={id !== 'off'} />}
                    name={t.sound.names[id]}
                    isCurrent={id === sound}
                    onClick={() => {
                      chooseSound(id)
                      playSound('key')
                      close()
                    }}
                  >
                    {id === sound && <CheckIcon />}
                  </Tile>
                </li>
              ))}
            </ul>
          )}
        </Dialog>
      )}
    </>
  )
}
