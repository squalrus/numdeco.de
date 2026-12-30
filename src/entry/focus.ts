/**
 * A ref that focuses its element when it appears, so Enter presses it. Unlike autoFocus, it never
 * scrolls, which on a short screen would hide the top of the page.
 */
export function focusInPlace(element: HTMLElement | null): void {
  element?.focus({ preventScroll: true })
}
