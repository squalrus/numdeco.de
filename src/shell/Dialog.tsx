import { useEffect, useRef, type ReactNode } from 'react'
import { useText } from '../text/text'
import './Dialog.css'

interface DialogProps {
  title: string
  /** Uses more of a wide window, so there's less to scroll. */
  isWide?: boolean
  /** Called after it has closed. Then stop rendering it. */
  onClosed: () => void
  /** Gets a function that closes the dialog. */
  children: (close: () => void) => ReactNode
}

/**
 * A window over the page, with a title. Close, Escape and a click beside it close it.
 * Render it only while it's open, so its content costs nothing during a game.
 */
export function Dialog({ title, isWide, onClosed, children }: DialogProps) {
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  // Closing it, rather than only removing it, gives the focus back to the button that opened it.
  const close = () => dialog.current?.close()

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={isWide ? 'dialog wide' : 'dialog'}
      aria-label={title}
      onClose={(event) => {
        // React also passes on the closing of a dialog inside this one.
        if (event.target === event.currentTarget) onClosed()
      }}
      onClick={(event) => {
        // The dialog's own area is covered by its content, so this is a click beside it.
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="dialog-heading">
          <h2>{title}</h2>
          <button type="button" className="button text" onClick={close}>
            {t.close}
          </button>
        </div>
        {children(close)}
      </div>
    </dialog>
  )
}
