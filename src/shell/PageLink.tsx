import type { ComponentProps } from 'react'

interface PageLinkProps extends ComponentProps<'a'> {
  href: string
  /** Goes to the address without loading the page again. */
  onOpen: (address: string) => void
}

/** A link to one of our own pages. Opening it in a new tab still works. */
export function PageLink({ href, onOpen, ...rest }: PageLinkProps) {
  return (
    <a
      {...rest}
      href={href}
      onClick={(event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return
        event.preventDefault()
        onOpen(href)
      }}
    />
  )
}
