import { pageAddress } from '../pages/address'
import { PageLink } from '../shell/PageLink'
import { useText } from '../text/text'

export interface DecksHeadingProps {
  current: 'myDecks' | 'popularDecks' | 'playDeck'
  onOpen: (address: string) => void
}

/** The title of the pages about decks, and the switch between them. */
export function DecksHeading({ current, onOpen }: DecksHeadingProps) {
  const t = useText()
  const names = { myDecks: t.myDecks.title, popularDecks: t.published.short, playDeck: t.playDeck.short }
  return (
    <>
      <h1 className="title">{t.nav.decks}</h1>
      <nav className="switch" aria-label={t.nav.decks}>
        {(['myDecks', 'popularDecks', 'playDeck'] as const).map((page) => (
          <PageLink
            key={page}
            href={pageAddress(page, t.locale)}
            aria-current={page === current ? 'page' : undefined}
            onOpen={onOpen}
          >
            {names[page]}
          </PageLink>
        ))}
      </nav>
    </>
  )
}
