import { useEffect, type RefObject } from 'react'

/** Beyond this the player means to zoom, perhaps to enlarge the navigation itself. */
const SLIGHT_ZOOM = 1.5

/** With less than this share of the window's height visible, the on-screen keyboard is open. */
const KEYBOARD_SHARE = 0.75

type Visible = Pick<VisualViewport, 'scale' | 'offsetLeft' | 'offsetTop' | 'height'>

/**
 * The transform that fits a bar at the bottom of the page into the part that's visible while slightly
 * zoomed in, or '' to leave it alone. `bottom` is where the bar ends without it.
 */
export function zoomTransform({ scale, offsetLeft, offsetTop, height }: Visible, bottom: number): string {
  // Browsers can report a scale just off 1 without any zoom.
  if (scale < 1.01 || scale > SLIGHT_ZOOM) return ''
  if (height * scale < bottom * KEYBOARD_SHARE) return ''
  return `translate(${offsetLeft}px, ${offsetTop + height - bottom}px) scale(${1 / scale})`
}

/**
 * Keeps a fixed bar at the bottom in view when the page is zoomed by accident. Fixed elements follow
 * the whole page, not the visible part, so the bar would otherwise move out of sight.
 */
export function useFollowZoom(bar: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const update = () => {
      const element = bar.current
      if (!element) return
      // On wide screens the navigation is part of the header. Offsets leave out the transform.
      const isFixed = getComputedStyle(element).position === 'fixed'
      element.style.transform = isFixed ? zoomTransform(viewport, element.offsetTop + element.offsetHeight) : ''
    }
    // The page may already be zoomed, such as after a game.
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [bar])
}
