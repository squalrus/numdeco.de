import { useState } from 'react'
import { Dialog } from '../shell/Dialog'
import { CheckIcon, CoinIcon } from '../shell/icons'
import { chooseSound, playDemo } from '../sound/sounds'
import { SOUNDS_FOR_SALE, type SoundChoice } from '../sound/soundStyles'
import { useText } from '../text/text'
import { chooseTheme } from '../themes/currentTheme'
import type { ThemeId } from '../themes/themes'
import { buy, owns, priceOf, usePurse } from './coins'
import { SoundRow, ThemeRow } from './StoreRow'
import { ThemeGroups } from './ThemeGroups'

/** Shows the player's coins and opens the store. Hidden until the first game is finished. */
export function CoinButton() {
  const t = useText()
  const [isOpen, setIsOpen] = useState(false)
  const purse = usePurse()
  const { coins, themes, sounds } = purse
  if (coins === 0 && themes.length === 0 && sounds.length === 0) return null
  const label = `${t.store.title}: ${t.store.coins(coins)}`
  const cannotBuy = (id: ThemeId | SoundChoice) => owns(purse, id) || priceOf(id) > coins
  const spokenPrice = (id: ThemeId | SoundChoice) => (owns(purse, id) ? t.store.owned : t.store.coins(priceOf(id)))

  const price = (id: ThemeId | SoundChoice) =>
    owns(purse, id) ? (
      <>
        <CheckIcon /> {t.store.owned}
      </>
    ) : (
      <>
        <CoinIcon size={18} /> {priceOf(id)}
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
            <div className="store">
              <p className="store-balance" role="status">
                <CoinIcon /> {t.store.balance(coins)}
              </p>
              <p className="quiet store-help">{t.store.help}</p>
              <ThemeGroups
                isForSale
                has={(id) => priceOf(id) > 0}
                tile={(id) => (
                  <ThemeRow
                    id={id}
                    spokenPrice={spokenPrice(id)}
                    isDisabled={cannotBuy(id)}
                    onBuy={() => {
                      if (buy(id)) chooseTheme(id)
                    }}
                  >
                    {price(id)}
                  </ThemeRow>
                )}
              />
              <section className="tile-group">
                <h3>{t.store.sounds}</h3>
                <ul className="for-sale">
                  {SOUNDS_FOR_SALE.map((id) => (
                    <li key={id}>
                      <SoundRow
                        id={id}
                        spokenPrice={spokenPrice(id)}
                        isDisabled={cannotBuy(id)}
                        onBuy={() => {
                          if (!buy(id)) return
                          chooseSound(id)
                          playDemo(id)
                        }}
                      >
                        {price(id)}
                      </SoundRow>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}
