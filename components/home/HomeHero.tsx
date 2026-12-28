import ArenaSeatingChart from 'components/home/ArenaSeatingChart'
import type { HomeQuest, SeatArena } from 'lib/homeData'
import Link from 'next/link'

/**
 * Homepage hero: headline, intro and two buttons beside a seating chart of
 * every arena.
 */
export default function HomeHero({
  seats,
  quest,
}: {
  seats: SeatArena[]
  quest?: HomeQuest | null
}) {
  return (
    <section className="container mx-auto flex max-w-7xl flex-col gap-8 px-4 pt-7 md:px-6 md:pt-10 lg:grid lg:grid-cols-[1fr_1.6fr] lg:items-center">
      <div className="flex flex-col gap-5 lg:gap-7">
        <h1 className="text-balance text-[2.875rem] font-bold leading-none tracking-[-0.035em] lg:text-[3.25rem] xl:text-[4.5rem]">
          Our quest to visit every NBA &amp; WNBA arena
        </h1>
        <p className="max-w-xl text-pretty text-lg leading-normal xl:text-xl xl:leading-normal">
          We travel for basketball. Every arena gets a real review, plus the
          hotels we stay in and the food we find along the way.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <Link
            href="/arenas"
            className="inline-flex h-13 items-center justify-center whitespace-nowrap rounded-[10px] bg-primary px-6 text-base font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            See the arena rankings
          </Link>
          <Link
            href="#fresh"
            className="inline-flex h-13 items-center justify-center whitespace-nowrap rounded-[10px] bg-card px-6 text-base font-bold transition-colors hover:bg-seat-butter"
          >
            Our latest trips
          </Link>
        </div>
      </div>
      {seats.length > 0 && <ArenaSeatingChart arenas={seats} quest={quest} />}
    </section>
  )
}
