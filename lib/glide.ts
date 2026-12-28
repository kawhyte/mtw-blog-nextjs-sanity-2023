// Longer distances take a little longer, but never more than 0.9s
const MIN_MS = 450
const MAX_MS = 900
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2

/** Any of these means the reader wants the page back, so the ride stops there */
const INTERRUPTIONS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/**
 * The site's one page scroll: starts gently, speeds up, lands softly. Jumps
 * straight there with reduced motion. `getTop` is asked again on every frame,
 * because photos that load on the way can push the target down. Returns a
 * function that stops it.
 */
export function glideTo(getTop: () => number, onArrive?: () => void) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: getTop(), behavior: 'instant' })
    onArrive?.()
    return () => {}
  }

  const from = window.scrollY
  const duration = Math.min(MAX_MS, MIN_MS + Math.abs(getTop() - from) / 10)
  let start: number | undefined
  let frame = 0

  const stop = () => {
    cancelAnimationFrame(frame)
    INTERRUPTIONS.forEach((type) => window.removeEventListener(type, stop))
  }
  const step = (now: number) => {
    start ??= now
    const progress = Math.min(1, (now - start) / duration)
    window.scrollTo({
      top: from + (getTop() - from) * easeInOut(progress),
      behavior: 'instant',
    })
    if (progress < 1) {
      frame = requestAnimationFrame(step)
    } else {
      stop()
      onArrive?.()
    }
  }

  INTERRUPTIONS.forEach((type) =>
    window.addEventListener(type, stop, { passive: true }),
  )
  frame = requestAnimationFrame(step)
  return stop
}

/** Where the page scrolls to for this element, below the sticky menu bar */
export function sectionTop(element: HTMLElement) {
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0
  const top = element.getBoundingClientRect().top + window.scrollY - margin
  const lowest = document.documentElement.scrollHeight - window.innerHeight
  return Math.max(0, Math.min(top, lowest))
}
