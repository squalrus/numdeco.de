import { useState } from 'react'

interface ShareButtonProps {
  link: string
  /** Sent along with the link by apps that support it. */
  message: string
  children: string
  label?: string
  className: string
}

/** Opens the share menu on touch devices and copies the link elsewhere. */
export function ShareButton({ link, message, children, label, className }: ShareButtonProps) {
  const [result, setResult] = useState<'copied' | 'failed'>()

  async function share() {
    if ('share' in navigator && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ text: message, url: link })
        return
      } catch (error) {
        // Closing the share menu is not a failure. For anything else, try copying.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(link)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }

  // Browsers can refuse to copy, so let the player do it by hand.
  if (result === 'failed') {
    return (
      <input
        className="share-link"
        aria-label="Link to copy"
        readOnly
        autoFocus
        value={link}
        onFocus={(event) => event.target.select()}
      />
    )
  }
  return (
    <button type="button" className={className} aria-label={label} onClick={share}>
      {children}
      {result === 'copied' && <span role="status"> ✓ Link copied</span>}
    </button>
  )
}
