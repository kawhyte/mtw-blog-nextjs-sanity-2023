import { pastelArrow, pastelLink } from 'components/ui/pastel-styles'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'

interface SwipeRowProps {
  title: string
  /** Where the title (and the "See all" card, if any) go; leave out for a plain title */
  seeAllHref?: string
  /** Label for the dashed end card; leave out when the row already shows everything */
  seeAllLabel?: string
  /** Homepage style: a line under the title and a text link beside the arrows */
  subtitle?: string
  linkLabel?: string
  /** Shorter link text for phones, e.g. "All 36" */
  shortLinkLabel?: string
  linkHref?: string
  /** The link leaves the site (opens in a new tab) */
  linkExternal?: boolean
  id?: string
  /** Homepage: bigger title on laptops and more space above the cards */
  roomy?: boolean
  /** Pastel look for the link and arrows (use inside `.theme-pastel`) */
  pastel?: boolean
  /** Shown between the header and the cards, e.g. filter chips */
  toolbar?: ReactNode
  children: ReactNode
}

/**
 * Airbnb-style horizontal row: swipe on touch, arrow buttons on desktop
 * (disabled at each end), and a dashed "See all" card at the end. Pure CSS
 * scroll-snap, the only JS is the arrow state.
 */
export default function SwipeRow({
  title,
  seeAllHref,
  seeAllLabel,
  subtitle,
  linkLabel,
  shortLinkLabel,
  linkHref,
  linkExternal = false,
  id,
  roomy = false,
  pastel = false,
  toolbar,
  children,
}: SwipeRowProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const updateEnds = useCallback(() => {
    const el = scroller.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    updateEnds()
    window.addEventListener('resize', updateEnds)
    return () => window.removeEventListener('resize', updateEnds)
  }, [updateEnds])

  const scrollByPage = (direction: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: 'smooth' })
  }

  const arrowClass = pastel
    ? pastelArrow
    : 'flex h-10 w-10 items-center justify-center rounded-full border-2 bg-card transition-colors enabled:border-border-bold enabled:text-foreground enabled:hover:bg-muted disabled:cursor-default disabled:border-border disabled:text-muted-foreground/50'

  return (
    <section
      id={id}
      className={`flex scroll-mt-24 flex-col ${roomy ? 'gap-6' : 'gap-5'}`}
    >
      <div
        className={`flex justify-between gap-4 ${subtitle ? 'items-end' : 'items-center'}`}
      >
        <div className={`flex min-w-0 flex-col ${roomy ? 'gap-1.5' : 'gap-1'}`}>
          <h2
            className={`text-title font-extrabold tracking-tight ${roomy ? 'md:text-section' : ''}`}
          >
            {seeAllHref && !linkLabel ? (
              <Link
                href={seeAllHref}
                scroll={false}
                className="-my-3 inline-block py-3 hover:text-primary"
              >
                {title} <span aria-hidden="true">›</span>
              </Link>
            ) : (
              title
            )}
          </h2>
          {subtitle && (
            <p className="text-sm text-muted-foreground sm:text-base">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-5 md:min-h-10">
          {linkLabel && linkHref && (
            <Link
              href={linkHref}
              scroll={false}
              {...(linkExternal
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
              className={`-my-3 whitespace-nowrap py-3 font-bold ${
                pastel ? pastelLink : 'text-sm text-pink-700 hover:underline'
              }`}
            >
              {shortLinkLabel ? (
                <>
                  <span className="sm:hidden">{shortLinkLabel}</span>
                  <span className="hidden sm:inline">{linkLabel}</span>
                </>
              ) : (
                linkLabel
              )}
              {(!pastel || linkExternal) && (
                <span aria-hidden="true"> {linkExternal ? '↗' : '→'}</span>
              )}
            </Link>
          )}
          <div
            // Nothing to scroll: no arrows, so the link sits at the right edge
            className={`hidden gap-2 ${pastel && atStart && atEnd ? '' : 'md:flex'}`}
          >
            <button
              type="button"
              aria-label={`Scroll ${title} left`}
              className={arrowClass}
              disabled={atStart}
              onClick={() => scrollByPage(-1)}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Scroll ${title} right`}
              className={arrowClass}
              disabled={atEnd}
              onClick={() => scrollByPage(1)}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {toolbar}

      {/* Bleeds to the screen edge on phones so the next card peeks in */}
      <div
        ref={scroller}
        onScroll={updateEnds}
        className="scrollbar-hide -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:scroll-px-0 md:gap-5 md:px-0"
      >
        {children}
        {seeAllLabel && seeAllHref && (
          <Link
            href={seeAllHref}
            scroll={false}
            className="flex aspect-square w-[68vw] max-w-64 shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-2xl border-[3px] border-dashed border-border-bold bg-card p-4 text-center transition-colors hover:bg-primary-soft-background pastel:border-0 pastel:bg-background pastel:hover:bg-pastel-butter sm:w-60 lg:w-62"
          >
            <span className="font-heading-family text-lg font-extrabold leading-tight sm:text-title">
              {seeAllLabel}
            </span>
            <span className="text-sm font-bold text-primary">
              Browse{!pastel && ' →'}
            </span>
          </Link>
        )}
      </div>
    </section>
  )
}
