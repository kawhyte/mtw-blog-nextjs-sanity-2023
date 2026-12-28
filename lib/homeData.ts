import type { CruiseListingItem } from './cruiseListing'
import type { GuideListingItem } from './guideListing'
import { FAVOURITES_COUNT, type ListingItem } from './reviewListing'
import type { ArenaHighlightCard, Essential } from './sanity.queries'

/*
 * Homepage data, shaped on the server so the page ships only what the cards
 * need. Everything here runs in getStaticProps, so the random hero pick is
 * made once per page refresh (no photo swap in the browser).
 */

/** An arena as a homepage card, plus the colour of its score */
export interface HomeArena extends ListingItem {
  ratingColor: string | null
  /** The photo is big enough for the large hero spot without looking pixelated */
  sharp: boolean
}

export type FreshKind = 'hotel' | 'food' | 'guide' | 'cruise'

/** One of the newest posts for "Fresh from the road" */
export interface FreshItem {
  kind: FreshKind
  item: ListingItem
  readMinutes: number | null
}

/** How far along the arena quest is */
export interface HomeQuest {
  visited: number
  total: number
  /** Cities still to go, e.g. ["New Orleans"] */
  toGo: string[]
}

export interface HomeGear {
  _id: string
  name: string
  image: Essential['productImage'] | null
}

const dimensions = (image: any) => {
  const { width = 0, height = 0 } = image?.asset?.metadata?.dimensions ?? {}
  return { width, height }
}

// Short side, in pixels, the photo needs for each spot (2x for sharp screens):
// the square cards are ~250px, the big hero tile ~380 x 480
const CARD_MIN = 500
const LEAD_MIN_HEIGHT = 900
const LEAD_MIN_WIDTH = 700

/**
 * The arena's sharpest photo: the first hero photo when it's big enough
 * (that's the one Kenny picked to lead the page), otherwise the largest of
 * the hero photos and the card image.
 */
function bestPhoto(arena: ArenaHighlightCard) {
  const candidates = [...(arena.heroPhotos ?? []), arena.arenaImage].filter(
    (image) => image?.asset,
  )
  const first = arena.heroPhotos?.find((image) => image?.asset)
  const shortSide = (image: any) =>
    Math.min(dimensions(image).width, dimensions(image).height)
  if (first && shortSide(first) >= CARD_MIN) return first
  return (
    candidates.sort(
      (a, b) =>
        dimensions(b).width * dimensions(b).height -
        dimensions(a).width * dimensions(a).height,
    )[0] ?? null
  )
}

export const toHomeArena = (arena: ArenaHighlightCard): HomeArena => {
  const average = Number(arena.displayRating?.average)
  const photo = bestPhoto(arena)
  const { width, height } = dimensions(photo)
  return {
    _id: arena._id,
    title: arena.name ?? '',
    slug: arena.slug ?? '',
    location: arena.location?.trim() || null,
    kind: null,
    date: arena.date ?? null,
    coverImage: photo,
    rating:
      average > 0
        ? {
            value: average,
            display: average.toFixed(1),
            text: arena.displayRating!.textRating,
          }
        : null,
    ratingColor: arena.displayRating?.color ?? null,
    sharp: height >= LEAD_MIN_HEIGHT && width >= LEAD_MIN_WIDTH,
  }
}

/** An arena with its place in the /arenas rankings */
export interface RankedArena extends HomeArena {
  rank: number
}

/** A seat in the hero's seating chart */
export interface SeatArena {
  slug: string
  name: string
  score: string
  rank: number
}

/**
 * Every scored arena, ranked like /arenas: by the unrounded score, with
 * exactly equal scores sharing a rank.
 */
export const rankArenas = (cards: ArenaHighlightCard[]): RankedArena[] => {
  const scored = cards
    .map((card) => ({
      arena: toHomeArena(card),
      score: card.displayRating?.averageRaw ?? 0,
    }))
    .filter(({ arena, score }) => arena.rating && score > 0)
    .sort((a, b) => b.score - a.score)
  const ranked: RankedArena[] = []
  scored.forEach(({ arena, score }, index) => {
    const prev = scored[index - 1]
    const rank =
      prev && Math.abs(prev.score - score) < 1e-9 ? ranked[index - 1].rank : index + 1
    ranked.push({ ...arena, rank })
  })
  return ranked
}

/** The top 12 arenas for "Whytes' favourites" */
export const topArenas = (ranked: RankedArena[]): RankedArena[] =>
  ranked.slice(0, FAVOURITES_COUNT)

/** The seating chart needs names, scores and links only, not photos */
export const toSeats = (ranked: RankedArena[]): SeatArena[] =>
  ranked
    .filter((arena) => arena.slug && arena.rating)
    .map(({ slug, title, rating, rank }) => ({
      slug,
      name: title,
      score: rating!.display,
      rank,
    }))

const shuffle = <T>(items: T[]) => {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** 3 random visited arenas with photos; the first (the only one on phones) has a sharp photo */
export function pickHeroArenas(arenas: HomeArena[]): HomeArena[] {
  const withPhotos = shuffle(arenas.filter((a) => a.coverImage && a.slug))
  const leadIndex = withPhotos.findIndex((a) => a.sharp)
  if (leadIndex > 0) withPhotos.unshift(...withPhotos.splice(leadIndex, 1))
  return withPhotos.slice(0, 3)
}

/** Quest progress for the hero; null when the arenas to go didn't load */
export function questProgress(
  visited: number,
  toGo: { location?: string }[] | null,
): HomeQuest | null {
  if (!toGo || visited === 0) return null
  const cities = toGo
    .map((arena) => arena.location?.split(',')[0].trim())
    .filter((city): city is string => !!city)
  return {
    visited,
    total: visited + toGo.length,
    toGo: [...new Set(cities)],
  }
}

/** The newest hotel, food, cruise and guide posts, newest first */
export function freshFromTheRoad(
  hotels: ListingItem[],
  food: ListingItem[],
  guides: GuideListingItem[],
  cruises: CruiseListingItem[],
  limit = 8,
): FreshItem[] {
  // Only the latest sailing: cruise reviews get edited for months, and the
  // older ones would keep jumping back into the row
  const cruise = [...cruises].sort((a, b) =>
    (b.date ?? '').localeCompare(a.date ?? ''),
  )[0]
  const all: FreshItem[] = [
    ...hotels.map((item) => ({
      kind: 'hotel' as const,
      item,
      readMinutes: null,
    })),
    ...food.map((item) => ({ kind: 'food' as const, item, readMinutes: null })),
    ...(cruise
      ? [{ kind: 'cruise' as const, item: cruise, readMinutes: null }]
      : []),
    ...guides.map((guide) => ({
      kind: 'guide' as const,
      item: {
        _id: guide._id,
        title: guide.title,
        slug: guide.slug,
        location: guide.location,
        kind: guide.category,
        date: guide.date,
        coverImage: guide.coverImage,
        rating: null,
      },
      readMinutes: guide.readMinutes,
    })),
  ]
  // A cruise card's date is its sailing, often months before the review goes
  // up, so it takes its place by when it was posted instead
  const newest = ({ kind, item }: FreshItem) =>
    (kind === 'cruise' && cruise?.postedAt) || item.date || ''
  return all.sort((a, b) => newest(b).localeCompare(newest(a))).slice(0, limit)
}

export const toHomeGear = (gear: Essential[], limit = 4): HomeGear[] =>
  gear
    .filter((item) => item.productImage?.asset)
    .slice(0, limit)
    .map((item) => ({
      _id: item._id,
      name: item.name ?? '',
      image: item.productImage ?? null,
    }))
