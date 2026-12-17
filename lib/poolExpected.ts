/**
 * Whether a hotel is expected to have a pool, worked out from fields every
 * review already has, so nobody has to remember to set anything.
 *
 * A missing pool (Pool = 0) only lowers the score where a pool is expected:
 * resorts (title says "Resort") and warm places (WARM_PLACES below).
 * Everywhere else it is left out of the score, as before.
 *
 * Staying somewhere warm that isn't matched? Add it to WARM_PLACES.
 */

/** Places where guests expect a pool. Matched as whole words in the Location field. */
export const WARM_PLACES = [
  // US
  'hawaii',
  'honolulu',
  'waikiki',
  'maui',
  'kauai',
  'kona',
  'florida',
  'miami',
  'orlando',
  'tampa',
  'key west',
  'fort lauderdale',
  'arizona',
  'phoenix',
  'scottsdale',
  'tucson',
  'las vegas',
  'paradise, nv',
  'henderson, nv',
  'palm springs',
  'palm desert',
  'san diego',
  'anaheim',
  'puerto rico',
  'san juan',
  // Mexico, Caribbean and Central America
  'mexico',
  'cancun',
  'cabo',
  'puerto vallarta',
  'tulum',
  'bahamas',
  'jamaica',
  'aruba',
  'barbados',
  'dominican republic',
  'punta cana',
  'turks and caicos',
  'cayman',
  'st lucia',
  'saint lucia',
  'antigua',
  'virgin islands',
  'costa rica',
  'belize',
  // Asia, Middle East and Pacific
  'singapore',
  'thailand',
  'bangkok',
  'phuket',
  'bali',
  'indonesia',
  'malaysia',
  'kuala lumpur',
  'vietnam',
  'philippines',
  'maldives',
  'dubai',
  'abu dhabi',
  'united arab emirates',
  'uae',
  'fiji',
  'tahiti',
  'bora bora',
]

// US state codes for warm states, matched only as the last part ("Miami, FL")
const WARM_STATE_CODES = ['hi', 'fl', 'az', 'pr']

const normalise = (s: string) =>
  s.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim()

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const WARM_RE = new RegExp(`\\b(${WARM_PLACES.map(escape).join('|')})\\b`)

export type PoolExpectedReason = 'resort' | 'warm destination'

/** Why a pool is expected at this hotel, or null when it isn't */
export function poolExpectedReason(hotel: {
  title?: string | null
  location?: string | null
}): PoolExpectedReason | null {
  if (hotel.title && /\bresort\b/i.test(hotel.title)) return 'resort'
  if (!hotel.location) return null
  // "New Mexico" must not match "mexico"
  const location = normalise(hotel.location).replace(/\bnew mexico\b/g, '')
  if (WARM_RE.test(location)) return 'warm destination'
  const lastPart = location.split(',').pop()?.trim() ?? ''
  if (WARM_STATE_CODES.includes(lastPart)) return 'warm destination'
  return null
}

/**
 * Options for calculateRating on a hotel: a missing pool counts as 0 where
 * one is expected. Pass the review's title and location.
 */
export const hotelScoreOptions = (hotel: {
  title?: string | null
  location?: string | null
}) => ({ countZero: poolExpectedReason(hotel) ? ['Pool'] : [] })
