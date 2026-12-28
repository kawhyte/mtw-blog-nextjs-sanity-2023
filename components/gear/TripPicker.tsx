import { GEAR_TRIPS, type GearTrip } from 'lib/gearSections'
import { useEffect, useRef } from 'react'

/** The row of trip buttons; tapping the picked trip again shows everything */
export default function TripPicker({
  trip,
  counts,
  onPick,
}: {
  trip: GearTrip | null
  counts: Record<GearTrip, number>
  onPick: (trip: GearTrip | null) => void
}) {
  const row = useRef<HTMLDivElement>(null)

  // On a phone the row scrolls sideways: keep a shared link's trip in view
  useEffect(() => {
    const picked = row.current?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    )
    if (!picked || !row.current) return
    row.current.scrollTo({
      left: picked.offsetLeft - row.current.offsetLeft - 16,
      behavior: 'smooth',
    })
  }, [trip])

  return (
    <div className="flex flex-col gap-2.5">
      <span id="trip-picker-label" className="text-base text-muted-foreground">
        What trip are you packing for?
      </span>
      <div
        ref={row}
        role="group"
        aria-labelledby="trip-picker-label"
        className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 lg:grid-cols-8"
      >
        {GEAR_TRIPS.map(({ value, title }) => {
          const on = trip === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(on ? null : value)}
              className={`flex min-h-11 shrink-0 items-center rounded-[10px] px-4 text-base font-bold transition-colors md:min-w-0 md:flex-col md:justify-center md:gap-0.5 md:px-2 md:py-3.5 ${
                on
                  ? 'bg-foreground text-white'
                  : 'bg-white text-foreground hover:bg-pastel-butter'
              }`}
            >
              <span className="whitespace-nowrap">{title}</span>
              <span
                className={`hidden text-sm font-normal md:block ${
                  on ? 'text-white/85' : 'text-muted-foreground'
                }`}
              >
                {counts[value]} things
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
