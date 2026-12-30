import { useState } from 'react'
import { useText } from '../text/text'
import type { Action } from '../usage/events'
import { countUsage } from '../usage/usage'
import { CopyByHand, copyText } from './copy'
import { CheckIcon, ShareIcon } from '../shell/icons'

interface ShareButtonProps {
  link: string
  /** Goes above the link. */
  message: string
  /** Draws a picture to go with them, where the share menu takes one. */
  picture?: () => Promise<File | undefined>
  children: string
  className: string
  /** What the usage counter adds one to. */
  counts?: Action
}

/** Opens the share menu on touch devices and copies the message elsewhere. */
export function ShareButton({ link, message, picture, children, className, counts = 'deckShared' }: ShareButtonProps) {
  const t = useText()
  const [result, setResult] = useState<'copied' | 'failed'>()

  async function share() {
    if ('share' in navigator && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share((await withPicture()) ?? { text: message, url: link })
        countUsage({ event: counts })
        return
      } catch (error) {
        // Closing the share menu is not a failure. For anything else, try copying.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    const isCopied = await copyText(`${message}\n${link}`)
    if (isCopied) countUsage({ event: counts })
    setResult(isCopied ? 'copied' : 'failed')
  }

  /** Undefined if there's no picture, or this device can't share one. */
  async function withPicture(): Promise<ShareData | undefined> {
    const file = await picture?.().catch(() => undefined)
    // Many apps leave out a separate link when there's a picture, so it's part of the text.
    const data = file && { text: `${message}\n${link}`, files: [file] }
    return data && navigator.canShare?.(data) ? data : undefined
  }

  return (
    <>
      <button type="button" className={className} onClick={share}>
        {result === 'copied' ? <CheckIcon /> : <ShareIcon />}
        {result === 'copied' ? t.share.copied : children}
      </button>
      <span role="status" className="visually-hidden">
        {result === 'copied' && t.share.copiedLong}
      </span>
      {result === 'failed' && <CopyByHand text={link} label={t.share.byHand} />}
    </>
  )
}
