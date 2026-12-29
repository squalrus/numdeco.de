import { useEffect } from 'react'
import { useText, type Text } from '../text/text'

/** Pages with their own title and description, for search results and link previews. */
export type PageId = keyof Text['pages']

/**
 * Keeps the browser's title and description right while the player moves around. The first ones
 * are already in the HTML: see scripts/pageHtml.ts.
 */
export function PageInfo({ page }: { page: PageId }) {
  const { title, description } = useText().pages[page]
  useEffect(() => {
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
  return null
}
