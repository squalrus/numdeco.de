import { useState } from 'react'
import { Dialog } from '../shell/Dialog'
import { CheckIcon, CoinIcon, SoundIcon } from '../shell/icons'
import { chooseSound, playDemo } from '../sound/sounds'
import { SOUNDS_FOR_SALE, type SoundChoice } from '../sound/soundStyles'
import { useText } from '../text/text'
import { chooseTheme } from '../themes/currentTheme'
import type { ThemeId } from '../themes/themes'
import { buy, owns, priceOf, usePurse } from './coins'
import { ThemeGroups } from './ThemeGroups'
import { ThemeTile } from './Tile'

/** Shows the player's coins and opens the store. Hidden until the first game is finished. */
export function CoinButton() {
  const t = useText()
  const [isOpen, setIsOpen] = useState(false)
  const purse = usePurse()
  const { coins, themes, sounds } = purse
  if (coins === 0 && themes.length === 0 && sounds.length === 0) return null
  const label = `${t.store.title}: ${t.store.coins(coins)}`
  const cannotBuy = (id: ThemeId | SoundChoice) => owns(purse, id) || priceOf(id) > coins

  const price = (id: ThemeId | SoundChoice) =>
    owns(purse, id) ? (
      <>
        <CheckIcon /> {t.store.owned}
      </>
    ) : (
      <>
        <CoinIcon size={16} /> {t.store.coins(priceOf(id))}
      </>
    )

  return (
    <>
      <button
        type="button"
        className="header-button coin-button"
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(true)}
      >
        <CoinIcon />
        {t.store.amount(coins)}
      </button>
      {isOpen && (
        <Dialog title={t.store.title} isWide onClosed={() => setIsOpen(false)}>
          {() => (
            <>
              <div className="store-intro">
                <p role="status">{t.store.balance(coins)}</p>
                <p className="quiet">{t.store.help}</p>
              </div>
              <ThemeGroups
                has={(id) => priceOf(id) > 0}
                tile={(id) => (
                  <ThemeTile
                    id={id}
                    isDisabled={cannotBuy(id)}
                    onClick={() => {
                      if (buy(id)) chooseTheme(id)
                    }}
                  >
                    {price(id)}
                  </ThemeTile>
                )}
              />
              <h3>{t.store.sounds}</h3>
              <ul className="sounds-for-sale">
                {SOUNDS_FOR_SALE.map((id) => {
                  const name = t.sound.names[id]
                  return (
                    <li key={id}>
                      <button type="button" className="small-button" aria-label={t.sound.listen(name)} title={t.sound.listen(name)} onClick={() => playDemo(id)}>
                        <SoundIcon on />
                      </button>
                      <b>{name}</b>
                      <button
                        type="button"
                        className="small-button"
                        aria-label={`${name}: ${owns(purse, id) ? t.store.owned : t.store.coins(priceOf(id))}`}
                        aria-disabled={cannotBuy(id)}
                        onClick={() => {
                          if (!buy(id)) return
                          chooseSound(id)
                          playDemo(id)
                        }}
                      >
                        {price(id)}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </Dialog>
      )}
    </>
  )
}
