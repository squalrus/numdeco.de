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
  /** A picture to go with them, where the share menu takes one, and the message to use with it. */
  picture?: { draw: () => Promise<File | undefined>; message: string }
  children: string
  className: string
  /** What the usage counter adds one to. */
  counts?: Action
}

/** Opens the share menu on touch devices and copies the message elsewhere. */
export function ShareButton({ link, message, picture, children, className, counts = 'deckShared' }: ShareButtonProps) {
  const t = useText()
  const [result, setResult] = useState<'copied' | 'failed'>()

  // Many apps leave out a link that's passed separately, so it's part of the text.
  const withLink = (text: string) => `${text}\n${link}`
  const text = withLink(message)

  async function share() {
    if ('share' in navigator && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share((await withPicture()) ?? { text })
        countUsage({ event: counts })
        return
      } catch (error) {
        // Closing the share menu is not a failure. For anything else, try copying.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    const isCopied = await copyText(text)
    if (isCopied) countUsage({ event: counts })
    setResult(isCopied ? 'copied' : 'failed')
  }

  /** Undefined if there's no picture, or this device can't share one. */
  async function withPicture(): Promise<ShareData | undefined> {
    const file = await picture?.draw().catch(() => undefined)
    const data = picture && file && { text: withLink(picture.message), files: [file] }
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
