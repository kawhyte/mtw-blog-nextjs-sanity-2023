import type { HomeQuest, SeatArena } from 'lib/homeData'
import { CHART_HEIGHT, CHART_WIDTH, seatingChart } from 'lib/seatingChart'
import Link from 'next/link'
import { type CSSProperties, useMemo, useState } from 'react'

/** Seat colours by the score shown on the site, best first */
const TIERS = [
  { min: 4.5, label: '4.5 and up', fill: 'fill-seat-pink', bg: 'bg-seat-pink' },
  { min: 4, label: '4.0 to 4.4', fill: 'fill-seat-peach', bg: 'bg-seat-peach' },
  {
    min: 3.5,
    label: '3.5 to 3.9',
    fill: 'fill-seat-butter',
    bg: 'bg-seat-butter',
  },
  { min: 0, label: 'Under 3.5', fill: 'fill-seat-mint', bg: 'bg-seat-mint' },
]

/** Seats pop in one by one, in rank order (.seat-pop in globals.css) */
const popOrder = (index: number) => ({ '--seat': index }) as CSSProperties

const CX = CHART_WIDTH / 2
const CY = CHART_HEIGHT / 2

/** The court in the middle, with the visited count at center court */
function Court({ visited, total }: { visited: number; total: number | null }) {
  return (
    <g className="stroke-white" strokeWidth={5}>
      <rect
        x={CX - 160}
        y={CY - 105}
        width={320}
        height={210}
        rx={8}
        stroke="none"
        className="fill-seat-peach/70"
      />
      {[CX - 158, CX + 96].map((x) => (
        <rect
          key={x}
          x={x}
          y={CY - 37}
          width={62}
          height={74}
          className="fill-seat-pink"
        />
      ))}
      <path d={`M${CX} ${CY - 105}V${CY + 105}`} />
      <circle cx={CX} cy={CY} r={82} className="fill-white" />
      <g
        stroke="none"
        textAnchor="middle"
        className="fill-foreground font-bold"
      >
        <text x={CX} y={CY + 14} fontSize={74} letterSpacing={-3}>
          {visited}
        </text>
        <text x={CX} y={CY + 42} className="text-[23px] lg:text-[19px]">
          {total ? `of ${total} visited` : 'visited'}
        </text>
      </g>
    </g>
  )
}

/**
 * Seating chart with one seat per arena: best scores courtside, and an empty
 * dashed seat for each arena still to go. On laptops the seats link to the
 * reviews; the numbers are too small for phones, so there it's a picture.
 */
export default function ArenaSeatingChart({
  arenas,
  quest,
}: {
  arenas: SeatArena[]
  quest?: HomeQuest | null
}) {
  const [active, setActive] = useState<SeatArena | null>(null)
  const visited = quest?.visited ?? arenas.length
  const total = quest?.total ?? null
  const toGo = total ? total - visited : 0
  const seats = useMemo(
    () => seatingChart(arenas.length + toGo),
    [arenas.length, toGo],
  )
  const cities = quest?.toGo ?? []
  const toGoLabel =
    cities.length > 0 && cities.length <= 3
      ? cities.join(', ')
      : `${toGo} arenas`

  return (
    <figure className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
      <p className="sr-only">
        {total
          ? `${visited} of ${total} arenas visited.`
          : `${visited} arenas visited.`}
        {toGo > 0 && ` Still to go: ${toGoLabel}.`}
      </p>
      {/* The arena rankings button leads to the same reviews as a real list,
          so the chart itself stays out of the tab order */}
      <div aria-hidden="true" className="flex flex-col gap-4">
        <p className="text-base font-medium">
          {active ? (
            <>
              <b>
                #{active.rank} {active.name}
              </b>
              , {active.score}
            </>
          ) : (
            'Best arenas sit closest to the court'
          )}
        </p>
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="block w-full overflow-visible"
          onMouseLeave={() => setActive(null)}
        >
          {arenas.map((arena, index) => {
            const seat = seats[index]
            const tier = TIERS.find(({ min }) => Number(arena.score) >= min)
            return (
              <Link
                key={arena.slug}
                href={`/arena/${arena.slug}`}
                prefetch={false}
                tabIndex={-1}
                onMouseEnter={() => setActive(arena)}
                className="group pointer-events-none lg:pointer-events-auto"
              >
                <g className="seat-pop" style={popOrder(index)}>
                  <path
                    d={seat.path}
                    strokeWidth={6}
                    strokeLinejoin="round"
                    className={`stroke-background transition-opacity group-hover:opacity-75 ${tier?.fill}`}
                  />
                  <text
                    x={seat.x}
                    y={seat.y + 6}
                    textAnchor="middle"
                    fontSize={18}
                    className="hidden fill-foreground font-bold lg:block"
                  >
                    {arena.rank}
                  </text>
                </g>
              </Link>
            )
          })}
          {seats.slice(arenas.length).map((seat, index) => (
            <g
              key={seat.path}
              className="seat-pop"
              style={popOrder(arenas.length + index)}
            >
              <path
                d={seat.path}
                strokeWidth={3}
                strokeDasharray="7 6"
                className="fill-white stroke-foreground"
              />
              {toGo === 1 && (
                <text
                  x={seat.x}
                  y={seat.y + 6}
                  textAnchor="middle"
                  fontSize={18}
                  className="hidden fill-foreground font-bold lg:block"
                >
                  Next
                </text>
              )}
            </g>
          ))}
          <Court visited={visited} total={total} />
        </svg>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium lg:gap-x-5 lg:text-base">
          {TIERS.map(({ label, bg }) => (
            <li key={label} className="flex items-center gap-2">
              <span className={`h-[18px] w-[18px] rounded ${bg}`} />
              {label}
            </li>
          ))}
          {toGo > 0 && (
            <li className="flex items-center gap-2">
              <span className="h-[18px] w-[18px] rounded border-2 border-dashed border-foreground bg-white" />
              {toGoLabel}, to go
            </li>
          )}
        </ul>
      </div>
    </figure>
  )
}
