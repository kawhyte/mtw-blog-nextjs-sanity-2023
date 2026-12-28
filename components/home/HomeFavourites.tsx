import ListingCard from 'components/listing/ListingCard'
import SwipeRow from 'components/listing/SwipeRow'
import type { RankedArena } from 'lib/homeData'
import { FAVOURITES_COUNT, type ListingItem } from 'lib/reviewListing'
import { useState } from 'react'

type Tab = 'arenas' | 'hotels' | 'food'

const TABS: {
  id: Tab
  label: string
  review: string
  linkLabel: string
  linkHref: string
}[] = [
  {
    id: 'arenas',
    label: 'Arenas',
    review: '/arena',
    linkLabel: 'Full rankings',
    linkHref: '/arenas',
  },
  {
    id: 'hotels',
    label: 'Hotels',
    review: '/hotel',
    linkLabel: 'All favourites',
    linkHref: '/hotels?type=favourites',
  },
  {
    id: 'food',
    label: 'Restaurants',
    review: '/food',
    linkLabel: 'All favourites',
    linkHref: '/food?type=favourites',
  },
]

/** Whytes' favourites (top 12 by score) with an Arenas / Hotels / Restaurants switch */
export default function HomeFavourites({
  arenas,
  hotels,
  food,
}: {
  arenas: RankedArena[]
  hotels: ListingItem[]
  food: ListingItem[]
}) {
  const lists: Record<Tab, ListingItem[]> = { arenas, hotels, food }
  // Tabs with nothing to show are left out; Arenas leads when it has data
  const tabs = TABS.filter((t) => lists[t.id].length > 0)
  const [tab, setTab] = useState<Tab>(tabs[0]?.id ?? 'arenas')
  const active = tabs.find((t) => t.id === tab) ?? tabs[0]

  if (!active) return null

  return (
    <SwipeRow
      roomy
      pastel
      key={active.id}
      title="Whytes’ favourites"
      subtitle={`Our ${FAVOURITES_COUNT} highest-rated arenas, stays and meals.`}
      linkLabel={active.linkLabel}
      shortLinkLabel={active.id === 'arenas' ? 'Rankings' : 'See all'}
      linkHref={active.linkHref}
      toolbar={
        <div className="flex gap-2" role="group" aria-label="Show favourites">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === active.id}
              onClick={() => setTab(t.id)}
              className={`min-h-10.5 rounded-[10px] px-4 text-base font-bold transition-colors ${
                t.id === active.id
                  ? 'bg-foreground text-white'
                  : 'bg-background text-foreground hover:bg-pastel-butter'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      }
    >
      {lists[active.id].map((item, index) => (
        <ListingCard
          key={item._id}
          item={item}
          href={`${active.review}/${item.slug}`}
          meta={item.location ?? ''}
          rank={active.id === 'arenas' ? (item as RankedArena).rank : index + 1}
          showRank
          showMonth={false}
          inRow
          roomy
          pastel
        />
      ))}
    </SwipeRow>
  )
}
