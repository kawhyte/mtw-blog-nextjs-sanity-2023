import { HOTEL_WEIGHTS } from './ratingWeights'

/**
 * Tier scoring guide for hotel ratings. The weights are the same for every
 * hotel; what changes is the bar. A Luxury bed is judged against other Luxury
 * beds. Shown under each rating in Studio, in the "Scored as" explainer on the
 * review page, and in full on /hotels/how-we-score.
 *
 * 10 = the best we'd expect for the tier, 7 = fine, what you'd expect. Most
 * scores land between 7 and 10, so those are the two anchors.
 */

// Matches the `category` options in schemas/hotelReview.ts
export const HOTEL_TIERS = ['economy', 'mid-scale', 'luxury'] as const
export type HotelTier = (typeof HOTEL_TIERS)[number]

export const HOTEL_TIER_LABELS: Record<HotelTier, string> = {
  economy: 'Economy',
  'mid-scale': 'Mid-Scale',
  luxury: 'Luxury',
}

export const isHotelTier = (value: unknown): value is HotelTier =>
  HOTEL_TIERS.includes(value as HotelTier)

export interface GuideLine {
  ten: string
  seven: string
}

export interface TierGuideEntry {
  /** hotelRating field name */
  key: keyof typeof HOTEL_WEIGHTS
  label: string
  /** Whole-number share of the overall score */
  weight: number
  /** One bar for every tier */
  same?: GuideLine
  tiers?: Record<HotelTier, GuideLine>
  /** Scored from measured Mbps (lib/mbpsToRating.ts), not by hand */
  fromMbps?: boolean
}

const pct = (key: keyof typeof HOTEL_WEIGHTS) =>
  Math.round(HOTEL_WEIGHTS[key] * 100)

const GUIDE: Omit<TierGuideEntry, 'weight'>[] = [
  {
    key: 'Location',
    label: 'Location',
    tiers: {
      economy: {
        ten: 'Safe area, easy parking or a short walk to transit',
        seven: 'Safe, but we drove for most things',
      },
      'mid-scale': {
        ten: 'Walk to food and the main sights',
        seven: 'A short ride to most things',
      },
      luxury: {
        ten: 'A setting worth the trip: on the beach, a great view, or the best address in town',
        seven: 'Nice area, but nothing special about the setting',
      },
    },
  },
  {
    key: 'Bed_Comfort',
    label: 'Bed Comfort',
    tiers: {
      economy: {
        ten: 'Firm, no sag, clean pillows. We slept well',
        seven: 'Comfortable enough, we noticed it once or twice',
      },
      'mid-scale': {
        ten: 'As good as our bed at home',
        seven: 'A good bed, pillows a bit thin',
      },
      luxury: {
        ten: 'Best sleep of the trip, great linens and pillows',
        seven: 'Comfortable, but nothing memorable for the price',
      },
    },
  },
  {
    key: 'Service',
    label: 'Service',
    tiers: {
      economy: {
        ten: 'Quick check-in, problems fixed fast',
        seven: 'Polite and got it done, nothing more',
      },
      'mid-scale': {
        ten: 'Friendly, helpful, fixed things on the first ask',
        seven: 'Polite but scripted',
      },
      luxury: {
        ten: 'Knew our name, sorted things before we asked',
        seven: 'Friendly, but we had to ask for anything extra',
      },
    },
  },
  {
    key: 'Room_Cleanliness',
    label: 'Room Cleanliness',
    same: {
      ten: 'Spotless, nothing to point out',
      seven: 'Clean, with one or two small misses',
    },
  },
  {
    key: 'Value',
    label: 'Value',
    tiers: {
      economy: {
        ten: 'Far more than the low price suggests',
        seven: 'Fair for the price',
      },
      'mid-scale': {
        ten: 'Felt like a step up for the price',
        seven: 'Fair, nothing special',
      },
      luxury: {
        ten: 'Worth the splurge, lived up to the brand',
        seven: 'A nice stay, but the premium felt steep',
      },
    },
  },
  {
    key: 'Room_Amenities',
    label: 'Room Amenities',
    tiers: {
      economy: {
        ten: 'Fridge, microwave, working TV, outlets by the bed',
        seven: 'The basics work, but one is missing',
      },
      'mid-scale': {
        ten: 'Coffee maker, streaming TV, USB by the bed',
        seven: 'Coffee and a TV, but dated or fiddly',
      },
      luxury: {
        ten: 'Espresso machine, robes, good toiletries, smart controls',
        seven: 'Good coffee and toiletries, no extras',
      },
    },
  },
  {
    key: 'Internet_Speed',
    label: 'Internet Speed',
    fromMbps: true,
    // Keep in step with lib/mbpsToRating.ts
    same: {
      ten: '100+ Mbps: video calls and streaming with no hiccups',
      seven:
        'Set from the speed we measure: 40+ Mbps is a 9, 23+ an 8, 13+ a 6, 6+ a 4',
    },
  },
  {
    key: 'Gym',
    label: 'Gym',
    tiers: {
      economy: {
        ten: 'A few working cardio machines and dumbbells',
        seven: 'One or two machines in a small room',
      },
      'mid-scale': {
        ten: 'Full cardio and weights, clean, open 24 hours',
        seven: 'Cardio and weights, but cramped',
      },
      luxury: {
        ten: 'Big, new kit, towels and water, maybe classes',
        seven: 'Decent kit, but no towels, water or extras',
      },
    },
  },
  {
    key: 'Pool',
    label: 'Pool',
    tiers: {
      economy: {
        ten: 'Clean, open and the water is warm enough',
        seven: 'Small, cold or short hours',
      },
      'mid-scale': {
        ten: 'Heated, loungers, room to swim',
        seven: 'Small but heated and clean',
      },
      luxury: {
        ten: 'Resort-style, with service by the pool',
        seven: 'A nice heated pool, but no service',
      },
    },
  },
]

/** Ordered by weight, heaviest first */
export const HOTEL_TIER_GUIDE: TierGuideEntry[] = GUIDE.map((g) => ({
  ...g,
  weight: pct(g.key),
})).sort((a, b) => b.weight - a.weight)

export const guideEntry = (key: string) =>
  HOTEL_TIER_GUIDE.find((g) => g.key === key)

/** The 10 and 7 lines for one rating at one tier */
export function guideLine(
  entry: TierGuideEntry,
  tier: HotelTier,
): GuideLine & { same: boolean } {
  if (entry.same) return { ...entry.same, same: true }
  return { ...entry.tiers![tier], same: false }
}

export const HOTEL_SCORING_GUIDE_PATH = '/hotels/how-we-score'
