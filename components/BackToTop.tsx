import { ArrowUp } from 'lucide-react'
import { type MouseEvent, useEffect, useRef } from 'react'

// Longer pages take a little longer, but never more than 0.9s
const MIN_MS = 450
const MAX_MS = 900
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2

/** Any of these means the reader wants the page back, so the ride stops there */
const INTERRUPTIONS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/** Scrolls to the top and calls onArrive there; returns a function that stops it */
function glideToTop(onArrive: () => void) {
  const from = window.scrollY
  const duration = Math.min(MAX_MS, MIN_MS + from / 10)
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
      top: from * (1 - easeInOut(progress)),
      behavior: 'instant',
    })
    if (progress < 1) {
      frame = requestAnimationFrame(step)
    } else {
      stop()
      onArrive()
    }
  }

  INTERRUPTIONS.forEach((type) =>
    window.addEventListener(type, stop, { passive: true }),
  )
  frame = requestAnimationFrame(step)
  return stop
}

/**
 * Footer link that glides up to the top while its arrow takes off and comes
 * back from below. With reduced motion it jumps there, and without JavaScript
 * the plain "#" link does the same.
 */
export default function BackToTop() {
  const arrow = useRef<HTMLSpanElement>(null)
  const stop = useRef<(() => void) | undefined>(undefined)

  useEffect(() => () => stop.current?.(), [])

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    stop.current?.()

    // Keyboard users carry on from the top of the page, not from the footer
    const focusTop = () =>
      document
        .querySelector<HTMLElement>('nav[aria-label="Main"] a')
        ?.focus({ preventScroll: true })

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      focusTop()
      return
    }

    arrow.current?.animate(
      [
        {
          transform: 'translateY(0)',
          easing: 'cubic-bezier(0.5, 0, 0.9, 0.4)',
        },
        { transform: 'translateY(-130%)', offset: 0.4 },
        {
          transform: 'translateY(130%)',
          offset: 0.4,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        },
        { transform: 'translateY(0)' },
      ],
      { duration: 420 },
    )
    stop.current = glideToTop(focusTop)
  }

  return (
    <a
      href="#"
      onClick={onClick}
      className="group flex min-h-11 items-center gap-1 font-bold text-foreground hover:text-primary"
    >
      Back to top
      <span aria-hidden="true" className="overflow-hidden py-0.5">
        <span ref={arrow} className="block">
          <ArrowUp className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </span>
      </span>
    </a>
  )
}
