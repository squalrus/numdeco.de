import { useState } from 'react'
import { CopyByHand, copyText } from './copy'

interface ShareButtonProps {
  link: string
  /** Goes above the link. */
  message: string
  children: string
  label?: string
  className: string
}

/** Opens the share menu on touch devices and copies the message elsewhere. */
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
    setResult((await copyText(`${message}\n${link}`)) ? 'copied' : 'failed')
  }

  return (
    <>
      <button type="button" className={className} aria-label={label} onClick={share}>
        {result === 'copied' ? 'Copied' : children}
      </button>
      <span role="status" className="visually-hidden">
        {result === 'copied' && 'Copied. Paste it into a message.'}
      </span>
      {result === 'failed' && <CopyByHand text={link} label="Copy this link yourself:" />}
    </>
  )
}
