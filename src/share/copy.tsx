/** Resolves to whether it worked. Browsers can refuse to copy. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Lets the player copy a link by hand when the browser refuses. */
export function CopyByHand({ link }: { link: string }) {
  return (
    <label className="copy-by-hand">
      Copy this link yourself:
      <input readOnly value={link} onFocus={(event) => event.target.select()} />
    </label>
  )
}
