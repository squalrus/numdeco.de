import './copy.css'

/** Resolves to whether it worked. Browsers can refuse to copy. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Lets the player copy by hand when the browser refuses. */
export function CopyByHand({ text, label }: { text: string; label: string }) {
  return (
    <label className="copy-by-hand">
      {label}
      <input className="field" readOnly value={text} onFocus={(event) => event.target.select()} />
    </label>
  )
}
