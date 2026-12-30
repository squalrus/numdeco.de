import './DeckPage.css'

/** The title of a deck's or a mode's own page, above its card. */
export function PageHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className="deck-page-heading">
      <h1>{title}</h1>
      <p className="quiet">{text}</p>
    </div>
  )
}
