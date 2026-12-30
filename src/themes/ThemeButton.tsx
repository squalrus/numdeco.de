import { useState } from 'react'
import { Dialog } from '../shell/Dialog'
import { CheckIcon, ThemeIcon } from '../shell/icons'
import { owns, usePurse } from '../store/coins'
import { ThemeGroups } from '../store/ThemeGroups'
import { ThemeTile } from '../store/Tile'
import { useText } from '../text/text'
import { chooseTheme, useTheme } from './currentTheme'

/** Switches between light and dark or, once a theme has been bought, opens a dialog with all of the player's themes. */
export function ThemeButton() {
  const t = useText()
  const [isOpen, setIsOpen] = useState(false)
  const theme = useTheme()
  const purse = usePurse()
  const hasChoice = purse.themes.length > 0
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = hasChoice ? t.theme.choose : t.theme[next]

  return (
    <>
      <button
        type="button"
        className="header-button symbol"
        aria-label={label}
        aria-haspopup={hasChoice ? 'dialog' : undefined}
        title={label}
        onClick={() => (hasChoice ? setIsOpen(true) : chooseTheme(next))}
        // A mouse click must not take focus, or the next Enter would press this again instead of submitting.
        onMouseDown={(event) => event.preventDefault()}
      >
        <ThemeIcon />
      </button>
      {isOpen && (
        <Dialog title={t.theme.choose} onClosed={() => setIsOpen(false)}>
          {(close) => (
            <ThemeGroups
              isSmall
              has={(id) => owns(purse, id)}
              tile={(id) => (
                <ThemeTile
                  id={id}
                  isSmall
                  isCurrent={id === theme}
                  onClick={() => {
                    chooseTheme(id)
                    close()
                  }}
                >
                  {id === theme && <CheckIcon />}
                </ThemeTile>
              )}
            />
          )}
        </Dialog>
      )}
    </>
  )
}
