import { glideTo } from 'lib/glide'
import { ArrowUp } from 'lucide-react'
import { type MouseEvent, useEffect, useRef } from 'react'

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

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (!reduced)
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
    stop.current = glideTo(() => 0, focusTop)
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
