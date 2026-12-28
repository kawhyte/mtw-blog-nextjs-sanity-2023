import Link from 'next/link'

export interface HomeCounts {
  arenas: number
  hotels: number
  food: number
  guides: number
  cruises: number
  gear: number
}

/** Real counts that open each section: five across on every screen */
export default function HomeQuickLinks({ counts }: { counts: HomeCounts }) {
  const links = [
    {
      href: '/arenas',
      count: counts.arenas,
      label: 'arenas ranked',
      short: 'Arenas',
    },
    {
      href: '/hotels',
      count: counts.hotels,
      label: 'hotel reviews',
      short: 'Hotels',
    },
    {
      href: '/food',
      count: counts.food,
      label: 'food reviews',
      short: 'Food',
    },
    {
      href: '/cruises',
      count: counts.cruises,
      label: 'cruise reviews',
      short: 'Cruises',
    },
    {
      href: '/guides',
      count: counts.guides,
      label: 'travel guides',
      short: 'Guides',
    },
  ]

  return (
    <nav
      aria-label="Browse the site"
      className="grid grid-cols-5 gap-1.5 md:gap-3 lg:gap-4"
    >
      {links.map(({ href, count, label, short }) => (
        <Link
          key={href}
          href={href}
          className="flex min-w-0 flex-col items-center gap-0.5 rounded-lg bg-card px-1 py-3 text-xs font-medium transition-colors hover:bg-pastel-butter md:rounded-xl md:text-sm lg:flex-row lg:items-baseline lg:gap-2.5 lg:p-5 lg:text-base"
        >
          <b className="text-title leading-none tracking-tight lg:text-3xl">
            {count}
          </b>
          <span className="whitespace-nowrap">
            <span className="lg:hidden">{short}</span>
            <span className="hidden lg:inline">{label}</span>
          </span>
        </Link>
      ))}
    </nav>
  )
}
