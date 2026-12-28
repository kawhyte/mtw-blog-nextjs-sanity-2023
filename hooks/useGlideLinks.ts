import { glideTo, sectionTop } from 'lib/glide'
import { useEffect } from 'react'

/**
 * Makes every plain `<a href="#section">` on the site glide to its section.
 * Without JavaScript they still jump there. Next's Link handles its own
 * clicks, so use a plain `<a>` for links within a page.
 */
export function useGlideLinks() {
  useEffect(() => {
    let stop: (() => void) | undefined

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const link = (event.target as Element).closest?.('a[href^="#"]')
      const hash = link?.getAttribute('href') ?? ''
      const section = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (!section) return

      event.preventDefault()
      stop?.()
      // Before the ride, so the Back button returns to where the reader was
      if (hash !== window.location.hash)
        window.history.pushState(null, '', hash)
      stop = glideTo(
        () => sectionTop(section),
        () => {
          // Keyboard users carry on from the section, as with a normal jump
          if (section.tabIndex < 0 && !section.hasAttribute('tabindex')) {
            section.setAttribute('tabindex', '-1')
            section.dataset.jumpTarget = ''
          }
          section.focus({ preventScroll: true })
        },
      )
    }

    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      stop?.()
    }
  }, [])
}
