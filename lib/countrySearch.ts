/**
 * Searching for a country. Reviews abroad name theirs ("Tokyo, Japan"), so
 * plain text search finds them. US and Canadian ones mostly end in a state or
 * province ("Chicago, IL", "Toronto, ON"), so for those two we work out the
 * country from the location, and nothing in Sanity has to change.
 */
import { cityKey } from './cityMatch'
import { findPort } from './cruisePorts'

export type SearchCountry = 'US' | 'CA'

export interface SearchPlace {
  _id: string
  location?: string | null
  /** Cruises have a port instead of a location */
  departurePort?: string | null
}

const list = (names: string) => new Set(names.split('|'))

const QUERIES: Record<SearchCountry, Set<string>> = {
  US: list('united states|united states of america|usa|u.s.a.|u.s.'),
  CA: list('canada'),
}

// What the last part of a location can say, lower case and without dots
const ENDINGS: Record<SearchCountry, Set<string>> = {
  US: list(
    'usa|us|united states|' +
      'al|ak|az|ar|ca|co|ct|de|dc|fl|ga|hi|id|il|in|ia|ks|ky|la|me|md|ma|mi|mn|ms|mo|mt|ne|nv|nh|nj|nm|ny|nc|nd|oh|ok|or|pa|pr|ri|sc|sd|tn|tx|ut|vt|va|wa|wv|wi|wy|' +
      'alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|district of columbia|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|puerto rico|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming',
  ),
  CA: list(
    'canada|can|ab|bc|mb|nb|nl|ns|on|pe|qc|sk|' +
      'alberta|british columbia|manitoba|new brunswick|newfoundland and labrador|nova scotia|ontario|prince edward island|quebec|québec|saskatchewan',
  ),
}

/** The country a search is for, when it's one that needs this file */
export function countryForQuery(query: string): SearchCountry | null {
  const name = query.trim().toLowerCase().replace(/\s+/g, ' ')
  if (QUERIES.US.has(name)) return 'US'
  if (QUERIES.CA.has(name)) return 'CA'
  return null
}

/** "Denver, CO (Colfax location)" and "Palo Alto, CA 94301" → "city, state" */
const placeKey = (location: string) =>
  cityKey(
    location.replace(/\([^)]*\)/g, '').replace(/\s\d{5}(-\d{4})?\s*$/, ''),
  )

function countryOfKey(key: string): SearchCountry | null {
  if (!key.includes(',')) return null
  const ending = key.split(', ').pop() ?? ''
  if (ENDINGS.US.has(ending)) return 'US'
  if (ENDINGS.CA.has(ending)) return 'CA'
  return null
}

/** The ids of everything we've reviewed in a country */
export function idsInCountry(
  places: SearchPlace[],
  country: SearchCountry,
): string[] {
  // Cities we know are there, for locations without a state ("Aria Hotel Las
  // Vegas", "Washington D.C.")
  const cities = new Set(
    places
      .map((place) => placeKey(place.location ?? ''))
      .filter((key) => countryOfKey(key) === country)
      .map((key) => key.split(', ')[0]),
  )

  return places
    .filter(({ location, departurePort }) => {
      if (!location) return findPort(departurePort ?? '')?.country === country
      const key = placeKey(location)
      if (key.includes(',')) return countryOfKey(key) === country
      return [...cities].some((city) => ` ${key} `.includes(` ${city} `))
    })
    .map((place) => place._id)
}
