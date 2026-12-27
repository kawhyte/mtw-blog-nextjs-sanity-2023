import { Building2, MapPin, Ship, Trophy, Utensils } from 'lucide-react'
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
      icon: Trophy,
      count: counts.arenas,
      label: 'arenas ranked',
      short: 'Arenas',
    },
    {
      href: '/hotels',
      icon: Building2,
      count: counts.hotels,
      label: 'hotel reviews',
      short: 'Hotels',
    },
    {
      href: '/food',
      icon: Utensils,
      count: counts.food,
      label: 'food reviews',
      short: 'Food',
    },
    {
      href: '/cruises',
      icon: Ship,
      count: counts.cruises,
      label: 'cruise reviews',
      short: 'Cruises',
    },
    {
      href: '/guides',
      icon: MapPin,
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
      {links.map(({ href, icon: Icon, count, label, short }) => (
        <Link
          key={href}
          href={href}
          className="flex min-w-0 flex-col items-center gap-1 rounded-2xl border-2 border-border bg-card px-1 py-2.5 text-xs text-foreground transition-colors hover:border-foreground/40 md:text-sm lg:flex-row lg:gap-3 lg:px-4 lg:py-4"
        >
          <span className="flex items-center justify-center lg:h-11 lg:w-11 lg:shrink-0 lg:rounded-[14px] lg:bg-primary-soft-background">
            <Icon
              className="h-[18px] w-[18px] text-primary md:h-[22px] md:w-[22px]"
              aria-hidden="true"
            />
          </span>
          <span className="flex min-w-0 flex-col items-center gap-0.5 lg:items-start">
            <b className="font-heading-family text-lg font-extrabold leading-none lg:text-title">
              {count}
            </b>
            <span className="whitespace-nowrap text-muted-foreground">
              <span className="lg:hidden">{short}</span>
              <span className="hidden lg:inline">{label}</span>
            </span>
          </span>
        </Link>
      ))}
    </nav>
  )
}
