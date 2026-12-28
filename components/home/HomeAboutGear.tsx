import SanityImage from 'components/SanityImage'
import { pastelLink } from 'components/ui/pastel-styles'
import type { HomeGear } from 'lib/homeData'
import { Globe } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

// Named to match the bio ("René and Kenny"), so nobody has to guess who's who
const DUO = [
  { name: 'Kenny', image: '/avatar_mr.png' },
  { name: 'René', image: '/avatar_mrs.png' },
]

// Typed in by hand (not in Sanity): bump it after a new country
const COUNTRIES_VISITED = 18

// A sample of the countries above; SVGs live in public/flags/<code>.svg
// (from the MIT-licensed country-flag-icons package). Each flag opens our
// reviews there: a site search for the country name, which matches review
// locations like "Tokyo, Japan". US reviews are stored by state ("Chicago,
// IL"), so the US flag opens the arena rankings instead.
const FLAGS: { code: string; name: string; href?: string }[] = [
  { code: 'us', name: 'United States', href: '/arenas' },
  { code: 'jm', name: 'Jamaica' },
  { code: 'jp', name: 'Japan' },
  { code: 'sg', name: 'Singapore' },
  { code: 'id', name: 'Indonesia' },
  { code: 'ca', name: 'Canada' },
  { code: 'mx', name: 'Mexico' },
  { code: 'gb', name: 'United Kingdom' },
  { code: 'fr', name: 'France' },
  { code: 'nl', name: 'Netherlands' },
  { code: 'dk', name: 'Denmark' },
  { code: 'se', name: 'Sweden' },
  { code: 'fi', name: 'Finland' },
]

/** "Meet the Whytes" and "What we pack", side by side on laptops */
const flagHref = (flag: (typeof FLAGS)[number]) =>
  flag.href ?? `/search?q=${encodeURIComponent(flag.name)}`

export interface AboutStats {
  arenasVisited: number
  arenasTotal: number
  hotels: number
  food: number
  cruises: number
}

/** "38 of 39 arenas · 106 hotels · ...", each a link to its listing */
function StatLine({ stats }: { stats: AboutStats }) {
  const items = [
    {
      href: '/arenas',
      value: `${stats.arenasVisited} of ${stats.arenasTotal}`,
      label: 'arenas',
      show: stats.arenasTotal > 0,
    },
    { href: '/hotels', value: stats.hotels, label: 'hotels', show: stats.hotels > 0 },
    { href: '/food', value: stats.food, label: 'restaurants', show: stats.food > 0 },
    { href: '/cruises', value: stats.cruises, label: stats.cruises === 1 ? 'cruise' : 'cruises', show: stats.cruises > 0 },
  ].filter((i) => i.show)
  if (items.length === 0) return null
  return (
    <ul
      className="flex flex-wrap items-center gap-x-6 text-base"
      aria-label="What we've reviewed"
    >
      {items.map((item) => (
        <li key={item.href}>
          {/* Inline (not flex), so the underline runs under number and word */}
          <Link
            href={item.href}
            className="inline-block py-2.5 underline decoration-primary decoration-2 underline-offset-[5px] hover:text-primary"
          >
            <b className="font-heading-family text-lg font-extrabold tabular-nums">
              {item.value}
            </b>{' '}
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function HomeAboutGear({
  gear,
  gearCount,
  stats,
}: {
  gear: HomeGear[]
  gearCount: number
  /** Left out when the counts didn't load */
  stats?: AboutStats
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
      <section className="flex flex-col gap-5 rounded-3xl bg-background p-6 md:gap-6 md:p-10">
        <div className="flex items-center gap-4 max-[359px]:flex-wrap">
          {DUO.map((person) => (
            <div
              key={person.name}
              className="flex flex-col items-center gap-1.5"
            >
              <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-white md:h-[88px] md:w-[88px]">
                <Image
                  src={person.image}
                  alt=""
                  width={76}
                  height={76}
                  unoptimized
                  className="h-[86%] w-[86%] rounded-full object-cover"
                />
              </span>
              <span className="whitespace-nowrap text-sm font-bold">
                {person.name}
              </span>
            </div>
          ))}
          <h2 className="ml-2 text-title font-extrabold tracking-tight md:text-section">
            Meet the Whytes
          </h2>
        </div>
        <p className="text-pretty text-base leading-relaxed md:text-base">
          We&apos;re René and Kenny, and we travel for basketball. Tip-off is
          only half the trip, so this is our playbook for everything around it:
          the hotels we crash in, the local food we hunt down and the gear we
          pack.
        </p>
        {stats && <StatLine stats={stats} />}
        <div className="flex flex-col gap-1.5">
          <p className="text-sm">
            <Globe
              className="-mt-0.5 mr-2 inline h-[18px] w-[18px] align-middle text-foreground"
              aria-hidden="true"
            />
            <b>{COUNTRIES_VISITED}</b> countries visited together.{' '}
            <span className="text-foreground/75">
              Tap a flag for our reviews there.
            </span>
          </p>
          {/* Each flag sits in a 44px tap area on phones, 36px on laptops */}
          <ul
            className="-mx-2 flex flex-wrap items-center"
            aria-label="Countries we've visited"
          >
            {FLAGS.map((flag) => (
              <li key={flag.code}>
                <Link
                  href={flagHref(flag)}
                  title={flag.name}
                  aria-label={
                    flag.href
                      ? `${flag.name}: see the arena rankings`
                      : `${flag.name}: see our reviews`
                  }
                  className="group flex h-11 w-11 items-center justify-center rounded-lg md:h-9 md:w-9"
                >
                  <Image
                    src={`/flags/${flag.code}.svg`}
                    alt=""
                    width={30}
                    height={20}
                    unoptimized
                    className="h-5 w-[30px] rounded-[3px] object-cover shadow-sm ring-1 ring-black/10 transition-transform group-hover:-translate-y-0.5 group-hover:ring-2 group-hover:ring-primary"
                  />
                </Link>
              </li>
            ))}
            {COUNTRIES_VISITED > FLAGS.length && (
              <li className="px-2 text-sm text-foreground/75">
                +{COUNTRIES_VISITED - FLAGS.length} more
              </li>
            )}
          </ul>
        </div>
      </section>

      {gear.length > 0 && (
        <section className="flex flex-col gap-5 rounded-3xl bg-pastel-mint p-6 md:gap-6 md:p-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title font-extrabold tracking-tight md:text-section">
              What we pack
            </h2>
            <Link
              href="/essentials"
              className={`-my-3 whitespace-nowrap py-3 font-bold ${pastelLink}`}
            >
              All {gearCount} items
            </Link>
          </div>
          <p className="text-base">
            Tried-and-tested gear for game days, cruises and day trips.
          </p>
          {/* One row per item: photo, name and price, then why we pack it.
              Each row opens that item on the gear page. */}
          <ul className="flex flex-col">
            {gear.map((item) => (
              <li key={item._id} className="border-t border-foreground/10 first:border-t-0">
                <Link
                  href={`/essentials#gear-${item._id}`}
                  className="group flex min-w-0 items-center gap-4 py-3"
                >
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white md:h-[72px] md:w-[72px]">
                    {item.image && (
                      <SanityImage
                        image={item.image}
                        width={160}
                        alt=""
                        sizes="72px"
                        className="h-4/5 w-4/5 object-contain"
                      />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-base font-bold leading-snug group-hover:text-primary group-hover:underline">
                      {item.name}
                      {item.price && (
                        <span className="font-semibold text-foreground/80">
                          {' '}
                          · ${Number.isInteger(item.price) ? item.price : item.price.toFixed(2)}
                        </span>
                      )}
                    </span>
                    {item.why && (
                      <span className="line-clamp-2 text-sm leading-snug text-foreground/80">
                        {item.why}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
