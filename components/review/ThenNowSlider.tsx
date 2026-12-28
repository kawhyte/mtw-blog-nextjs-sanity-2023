import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useId, useState } from 'react'

import SanityImage from '@/components/SanityImage'

export interface ThenNowPair {
  key: string
  /** Short name of the spot, e.g. "Living area" */
  label: string
  /** What changed, shown under the photo */
  caption?: string
  before: any
  after: any
}

interface ThenNowSliderProps {
  pairs: ThenNowPair[]
  /** Month of the earlier photo, e.g. "Apr 2021" */
  beforeLabel: string
  /** Month of the revisit photo, e.g. "Nov 2026" */
  afterLabel: string
}

/**
 * Drag to compare the same spot across visits. The handle is a real range
 * input laid over the photo, so dragging, tapping anywhere on the photo and
 * the arrow keys all work, and screen readers announce the position.
 */
export default function ThenNowSlider({
  pairs,
  beforeLabel,
  afterLabel,
}: ThenNowSliderProps) {
  const [active, setActive] = useState(0)
  const [pct, setPct] = useState(50)
  const id = useId()
  if (!pairs.length) return null
  const pair = pairs[Math.min(active, pairs.length - 1)]

  return (
    <div className="my-6">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-extrabold text-foreground">
          Then &amp; now
        </h3>
        {pairs.length > 1 && (
          <span className="text-sm font-medium text-muted-foreground">
            {pairs.length} spots
          </span>
        )}
      </div>

      {pairs.length > 1 && (
        <div
          className="-mx-5 mb-3 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-hide sm:mx-0 sm:px-0"
          role="group"
          aria-label="Choose a spot to compare"
        >
          {pairs.map((p, i) => {
            const on = i === active
            return (
              <button
                key={p.key}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setActive(i)
                  setPct(50)
                }}
                className={`flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-bold transition-colors pastel:rounded-[10px] ${
                  on
                    ? 'bg-foreground text-background pastel:text-white'
                    : 'bg-muted text-foreground hover:bg-border pastel:bg-white pastel:hover:bg-pastel-butter'
                }`}
              >
                <span className="h-8 w-8 overflow-hidden rounded-full pastel:rounded-md">
                  <SanityImage
                    image={p.after}
                    width={64}
                    height={64}
                    sizes="32px"
                    className="h-full w-full object-cover"
                    alt=""
                  />
                </span>
                {p.label}
              </button>
            )
          })}
        </div>
      )}

      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted sm:aspect-[16/10]">
        {/* Revisit photo underneath, earlier photo clipped on top */}
        <SanityImage
          key={`${pair.key}-after`}
          image={pair.after}
          width={1200}
          sizes="(max-width: 640px) 100vw, 760px"
          className="absolute inset-0 h-full w-full object-cover"
          alt={pair.after?.alt || `${pair.label}, ${afterLabel}`}
        />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
        >
          <SanityImage
            key={`${pair.key}-before`}
            image={pair.before}
            width={1200}
            sizes="(max-width: 640px) 100vw, 760px"
            className="absolute inset-0 h-full w-full object-cover"
            alt={pair.before?.alt || `${pair.label}, ${beforeLabel}`}
          />
        </div>

        <span className="pointer-events-none absolute left-3 top-3 rounded-full pastel:rounded-lg bg-gray-900/75 px-3 py-1 text-xs font-extrabold text-white shadow">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full pastel:rounded-lg bg-white px-3 py-1 text-xs font-extrabold text-gray-900 shadow">
          {afterLabel}
        </span>

        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={1}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          aria-label={`Compare ${pair.label}: ${beforeLabel} on the left, ${afterLabel} on the right`}
          aria-valuetext={`${pct} percent ${beforeLabel}`}
          className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0"
          style={{ touchAction: 'pan-y' }}
        />

        {/* Divider and handle follow the slider */}
        <div
          className="pointer-events-none absolute inset-y-0 z-20 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.35)]"
          style={{ left: `${pct}%` }}
        />
        <div
          className="pointer-events-none absolute top-1/2 z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg peer-focus-visible:ring-4 peer-focus-visible:ring-primary"
          style={{ left: `${pct}%` }}
          aria-hidden="true"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
          <ChevronRight className="-ml-1 h-4 w-4" strokeWidth={2.5} />
        </div>
      </div>

      {(pair.caption || pair.label) && (
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/80">
          <b className="font-bold text-foreground">{pair.label}.</b>{' '}
          {pair.caption}
        </p>
      )}
      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sm:hidden">Drag or tap the photo to compare</span>
        <span className="hidden sm:inline">
          Drag the handle, tap the photo, or use the arrow keys
        </span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </p>
    </div>
  )
}
