import type { GalleryImage } from 'components/ImageGallery'
import type { Faq } from 'lib/faq'
import type { ListingRating } from 'lib/reviewListing'
import { groq } from 'next-sanity'

// ------------------------------
// 1. Core Field Definitions
// ------------------------------

// LEGACY CORE FIELDS REMOVED - These included linkType which doesn't exist in independent schemas

// ------------------------------
// 2. Rating Field Definitions
// ------------------------------
// LEGACY RATING FIELDS REMOVED - These were only used by legacy field fragments
// Modern queries define rating fields inline as needed

// ------------------------------
// 3. Reusable Content-Type Specific Field Sets
// ------------------------------

// LEGACY FIELD FRAGMENTS REMOVED - These were only used by the legacy combined field definitions

// ------------------------------
// 4. Combined Field Definitions
// ------------------------------
// LEGACY FIELD DEFINITIONS REMOVED - These referenced the legacy post schema with linkType
// Modern queries use schema-specific field definitions directly

// ------------------------------
// 5. Specialized Field Sets
// ------------------------------

const travelEssentialFields = groq`
    _id,
    name,
    link,
    date,
    description,
    recommend,
    price,
    section,
    tripType,
    whyWePack,
    howWeUseIt,
    featured,
    affiliate,
    // No crop or hotspot: the card always shows the whole photo
    productImage {
      _type,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    }
`

// Optimized arenaFields for listing page - reduced payload
const arenaFields = groq`
    _id,
    name,
    "slug": slug.current,
    "arenaImage": coalesce(arenaImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    // Team names + logos for the /arenas quest map hover card (stored in
    // the arena's "Teams / Logos" field, which is named gallery)
    "teams": gallery[0...2] { name, hotspot, crop, asset->{ _id } },
    location,
    buildDate,
    venueNote,
    capacity,
    visited,
    arenaReview {
      transportation,
      walkability,
      vibes,
      view,
      seatComfort,
      food
    },
    date,
    "updatedAt": _updatedAt,
    "revisitCount": count(revisits),
    revisits[] {
      visitDate,
      ratingUpdates {
        transportation,
        walkability,
        vibes,
        view,
        seatComfort,
        food
      }
    }
`

// Full arenaFields for individual arena pages
const arenaFieldsDetailed = groq`
    _id,
    name,
    currentName,
    "slug": slug.current,
    "arenaImage": coalesce(arenaImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    gallery[] {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } },
      attendedGames[] {
        gameDate,
        opponent,
        homeScore,
        awayScore,
        seasonType,
        overtimePeriods,
        eventName,
        playerOfGame[] {
          _key,
          playerName,
          teamName,
          points,
          rebounds,
          assists,
          nbaPlayerId
        }
      }
    },
    location,
    excerpt,
    buildDate,
    venueNote,
    capacity,
    heroPhotos[] {
      ...,
      caption,
      category,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    photoGallerySection {
      mainImage {
        ...,
        category,
        asset->{ _id, metadata { lqip, dimensions { width, height } } }
      },
      otherImages[] {
        ...,
        category,
        asset->{ _id, metadata { lqip, dimensions { width, height } } }
      }
    },
    imageGallery[] {
      ...,
      caption,
      category,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    visited,
    videoUrl,
    verdictHeadline,
    prosConsVerdict {
      positives,
      negatives,
      verdict
    },
    arenaReview {
      transportation,
      walkability,
      vibes,
      view,
      seatComfort,
      food
    },
    date,
    "updatedAt": _updatedAt,
    "revisitCount": count(revisits),
    revisits[] {
      visitDate,
      notes,
      ratingUpdates
    },
    arenaFoodItems[] {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    hotelStays[] {
      visitDate,
      hotel-> {
        title,
        "slug": slug.current,
        location,
        category,
        "coverImage": coalesce(coverImage, heroPhotos[0]) {
          ...,
          asset->{ _id, metadata { lqip, dimensions { width, height } } }
        },
        hotelRating
      },
      hotelName,
      nightsStayed
    },
    viewFromSeat[] {
      _key,
      seatInfo,
      seatType,
      ticketPrice,
      seatVideoUrl,
      photos[] {
        ...,
        asset->{ _id, metadata { lqip, dimensions { width, height } } }
      }
    },
    faqs[] {
      question,
      answer
    }
`
// Define Arena Type Name - PLEASE VERIFY THIS matches your Sanity Studio schema
const ARENA_TYPE_NAME = 'arenas' // Or 'arena' - CHECK YOUR SCHEMA

// ------------------------------
// 6. Generic Query Functions
// ------------------------------

/**
 * Constructs a Groq query to fetch documents of a specific type.
 * Includes handling for slice parameters which are passed at fetch time.
 */
const fetchDocuments = (
  type: string,
  fields: string,
  options: { order?: string; where?: string; slice?: string } = {},
): string => {
  let query = `*[_type == "${type}"`
  if (options.where) {
    query += ` && (${options.where})` // Ensure 'where' is enclosed if complex
  }
  query += `]`
  if (options.order) {
    query += ` | order(${options.order})`
  }
  // Apply slice if provided (e.g., '[$start...$end]' or '[0...10]')
  if (options.slice) {
    // The actual values for $start/$end are added by the client fetch call
    query += ` ${options.slice}`
  }
  query += ` {${fields}}`
  return query
}

// LEGACY FUNCTION REMOVED - fetchDocumentAndRelated used legacy field definitions

/**
 * Constructs a Groq query to fetch slugs for a given document type.
 */
const fetchSlugs = (type: string, filter?: string): string => {
  let query = `*[_type == "${type}"`
  if (filter) {
    query += ` && (${filter})` // Enclose filter
  }
  query += ` && defined(slug.current)][].slug.current`
  return query
}

/**
 * Constructs a Groq query to fetch a single document by slug.
 */
// Scheduled posts (publishedAt in the future) stay hidden on their own page
// until their time, except in preview. Pass { preview: true } to see them.
const SCHEDULED_FILTER = '$preview || !defined(publishedAt) || publishedAt <= now()'

const fetchDocumentBySlug = (
  type: string,
  fields: string,
  slugField: string,
  filter?: string,
): string => {
  let query = `*[_type == "${type}" && ${slugField} == $slug`
  if (filter) {
    query += ` && (${filter})` // Enclose filter
  }
  query += `][0] {${fields}}`
  return query
}

// ------------------------------
// 7. Exported Queries (General, Slugs, By Slug, Fetch All Type)
// ------------------------------

export const travelEssentialQuery = fetchDocuments(
  'essential',
  travelEssentialFields,
  {
    // Items from the old "Skip it" switch stay off the site
    where: 'recommend != false',
    order: 'coalesce(featured, false) desc, date desc',
  },
)

// --- Arena Queries ---
export const arenaQuery = fetchDocuments(ARENA_TYPE_NAME, arenaFields, {
  order: 'name asc',
})

// --- NEW: Arena Slugs Query ---
// Fetches just the slugs for all arenas, needed for getStaticPaths
export const arenaSlugsQuery = fetchSlugs(
  ARENA_TYPE_NAME,
  'defined(slug.current)',
)

// --- NEW: Single Arena By Slug Query ---
// Fetches a single arena document based on its slug
export const arenaBySlugQuery = fetchDocumentBySlug(
  ARENA_TYPE_NAME,
  arenaFieldsDetailed, // Use the detailed fields for individual pages
  'slug.current',
)
// --- End Arena Queries ---

// --- NEW: Independent Guide Document Queries ---
export const independentGuideFields = groq`
  _id,
  title,
  summary,
  date,
  location,
  "coverImage": coalesce(coverImage, heroPhotos[0]) {
    ...,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  category,
  faqs[] { _key, question, answer },
  content[] {
    ...,
    _type == "image" => {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    _type == "imageGroup" => {
      ...,
      images[] {
        ...,
        asset->{ _id, metadata { lqip, dimensions { width, height } } }
      }
    },
    _type == "mediaWithText" => {
      ...,
      image {
        ...,
        asset->{ _id, metadata { lqip, dimensions { width, height } } }
      }
    }
  },
  gallery[] {
    ...,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  tags,
  "slug": slug.current,
  "updatedAt": _updatedAt
`

// Lightweight fields for listing/card pages (no content body, no gallery)
export const guideCardFields = groq`
  _id,
  title,
  summary,
  date,
  location,
  category,
  tags,
  "slug": slug.current,
  "coverImage": coalesce(coverImage, heroPhotos[0]) {
    ...,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  }
`

// Lightweight hotel fields for listing/card pages.
// Excludes heavy detail-only fields: content, gallery, verdict, positives,
// negatives, revisits[], roomAmenities, techRating, tip, youtube,
// blurbSource, blurbUrl, nearestArena, resortFee, parking, breakfast.
export const hotelCardFields = groq`
  _id,
  title,
  date,
  location,
  category,
  room,
  lounge,
  "coverImage": coalesce(coverImage, heroPhotos[0]) {
    ...,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  seoExcerpt,
  hotelRating,
  "internetSpeed": coalesce(hotelRating.internetSpeed, internetSpeed),
  tags,
  wouldReturn,
  priceTier,
  bestFor,
  "slug": slug.current,
  "updatedAt": _updatedAt,
  "revisitCount": count(revisits)
`

// Lightweight food fields for listing/card pages.
// Excludes heavy detail-only fields: content, gallery, verdict, positives,
// negatives, revisits[], tip, youtube, nearestArena.
export const foodCardFields = groq`
  _id,
  title,
  date,
  location,
  diningType,
  "coverImage": coalesce(coverImage, heroPhotos[0]) {
    ...,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  seoExcerpt,
  individualFoodRating,
  foodRating,
  takeoutRating,
  quickBiteRating,
  tags,
  priceTier,
  "slug": slug.current,
  "updatedAt": _updatedAt,
  "revisitCount": count(revisits)
`

// Guide slugs query
export const guideSlugsQuery = fetchSlugs('guide')

// Single guide by slug
export const guideBySlugQuery = fetchDocumentBySlug(
  'guide',
  independentGuideFields,
  'slug.current',
  SCHEDULED_FILTER,
)

// All guides query (card fields only, used on listing page)
export const allGuidesQuery = groq`
  *[_type == "guide" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    ${guideCardFields}
  }
`

// Guides by category (card fields only, used for filter tabs)
// Related guides, same category, different slug, max 3
// --- End Independent Guide Document Queries ---

// --- NEW: Independent Hotel Review Document Queries ---
export const independentHotelReviewFields = groq`
  _id,
  title,
  date,
  location,
  category,
  room,
  lounge,
  "coverImage": coalesce(coverImage, heroPhotos[0]) {
    ...,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  seoExcerpt,
  verdictHeadline,
  blurbSource,
  blurbUrl,
  tip,
  heroPhotos[] {
    ...,
    caption,
    category,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  gallery[] {
    ...,
    caption,
    category,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  youtube,
  hotelRating,
  "internetSpeed": coalesce(hotelRating.internetSpeed, internetSpeed),
  roomAmenities,
  techRating,
  positives,
  negatives,
  verdict,
  faqs[] { _key, question, answer },
  content,
  tags,
  wouldReturn,
  priceTier,
  bestFor,
  resortFee,
  parking,
  breakfast,
  "slug": slug.current,
  "updatedAt": _updatedAt,
  "revisitCount": count(revisits),
  revisits[] {
    visitDate,
    summary,
    headline,
    highlights,
    notes,
    photos[] {
      ...,
      caption,
      category,
      asset->{ _id, metadata { lqip, dimensions { width, height } } },
      compareWith {
        ...,
        asset->{ _id, metadata { lqip, dimensions { width, height } } }
      }
    },
    ratingUpdates,
    room,
    internetSpeed,
    positives,
    negatives,
    youtube,
    techRating
  },
  nearestArena-> {
    name,
    "slug": slug.current,
    location,
    "arenaImage": coalesce(arenaImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    }
  }
`

// Hotel review slugs query
export const hotelReviewSlugsQuery = fetchSlugs('hotelReview')

// Single hotel review by slug
export const hotelReviewBySlugQuery = fetchDocumentBySlug(
  'hotelReview',
  independentHotelReviewFields,
  'slug.current',
  SCHEDULED_FILTER,
)

// All hotel reviews query
export const allHotelReviewsQuery = groq`
  *[_type == "hotelReview" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    ${hotelCardFields}
  }
`

// Top hotel reviews for rankings/top lists
// Hotel reviews by category
export const hotelReviewsByCategoryQuery = groq`
  *[_type == "hotelReview" && category == $category && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    ${hotelCardFields}
  }
`
// --- End Independent Hotel Review Document Queries ---

// --- NEW: Independent Food Review Document Queries ---
export const independentFoodReviewFields = groq`
  _id,
  title,
  date,
  location,
  diningType,
  "coverImage": coalesce(coverImage, heroPhotos[0]) {
    ...,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  seoExcerpt,
  verdictHeadline,
  tip,
  individualFoodRating,
  heroPhotos[] {
    ...,
    caption,
    category,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  gallery[] {
    ...,
    caption,
    category,
    asset->{ _id, metadata { lqip, dimensions { width, height } } }
  },
  youtube,
  foodRating,
  takeoutRating,
  quickBiteRating,
  positives,
  negatives,
  verdict,
  faqs[] { _key, question, answer },
  content,
  tags,
  priceTier,
  "slug": slug.current,
  "updatedAt": _updatedAt,
  "revisitCount": count(revisits),
  revisits[] {
    visitDate,
    summary,
    headline,
    highlights,
    notes,
    photos[] {
      ...,
      caption,
      category,
      asset->{ _id, metadata { lqip, dimensions { width, height } } },
      compareWith {
        ...,
        asset->{ _id, metadata { lqip, dimensions { width, height } } }
      }
    },
    foodRatingUpdates,
    takeoutRatingUpdates,
    quickBiteRatingUpdates
  },
  nearestArena-> {
    name,
    "slug": slug.current,
    location,
    "arenaImage": coalesce(arenaImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    }
  }
`

// Top food reviews for rankings/top lists
// Food review slugs query
export const foodReviewSlugsQuery = fetchSlugs('foodReview')

// Single food review by slug
export const foodReviewBySlugQuery = fetchDocumentBySlug(
  'foodReview',
  independentFoodReviewFields,
  'slug.current',
  SCHEDULED_FILTER,
)

// All food reviews query
export const allFoodReviewsQuery = groq`
  *[_type == "foodReview" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    ${foodCardFields}
  }
`

// Food reviews by dining type
export const foodReviewsByDiningTypeQuery = groq`
  *[_type == "foodReview" && diningType == $diningType && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    ${foodCardFields}
  }
`
// --- End Independent Food Review Document Queries ---

// Export Guide type
export interface Guide {
  _id: string
  title?: string
  slug?: string
  summary?: string
  coverImage?: any
  date?: string
  updatedAt?: string
  location?: string
  category?: string
  content?: any[]
  faqs?: Faq[]
  gallery?: any[]
  tags?: string[]
}

// Export HotelReview type
export interface HotelReview {
  _id: string
  title?: string
  slug?: string
  date?: string
  updatedAt?: string
  location?: string
  category?: string
  room?: string
  lounge?: string
  coverImage?: any
  seoExcerpt?: string
  verdictHeadline?: string // One-line "The Verdict" shown under the photos
  blurbSource?: string
  blurbUrl?: string
  tip?: any[]
  heroPhotos?: GalleryImageItem[] // Hero block (first = large), max 5
  gallery?: any[]
  youtube?: string
  hotelRating?: {
    internetSpeed?: number
    Internet_Speed?: number
    Value?: number
    Gym?: number
    Service?: number
    Room_Cleanliness?: number
    Bed_Comfort?: number
    Room_Amenities?: number
    Pool?: number
    Location?: number
  }
  internetSpeed?: number
  roomAmenities?: any
  techRating?: any
  positives?: string[]
  negatives?: string[]
  verdict?: any[]
  content?: any[]
  faqs?: Faq[]
  tags?: string[]
  wouldReturn?: 'yes' | 'if_prices_drop' | 'maybe' | 'no'
  priceTier?: 'under_100' | '100_200' | '200_350' | '350_500' | '500_plus'
  bestFor?: string[]
  resortFee?: {
    amount?: number
    covers?: string[]
    worthIt?: 'yes' | 'partially' | 'no'
  }
  parking?: {
    parkingType?: 'valet' | 'self_park' | 'street' | 'none'
    dailyCost?: number
  }
  breakfast?: 'included' | 'paid' | 'none'
  revisitCount?: number
  revisits?: Array<{
    visitDate: string
    summary?: string
    headline?: string
    highlights?: string[]
    notes?: any[]
    photos?: GalleryImage[]
    /** Set only when this visit was in a different room */
    room?: string
    internetSpeed?: number
    positives?: string[]
    negatives?: string[]
    youtube?: string
    techRating?: Record<string, string>
    ratingUpdates?: Partial<{
      Location: number
      Bed_Comfort: number
      Service: number
      Value: number
      Room_Cleanliness: number
      Room_Amenities: number
      Internet_Speed: number
      Gym: number
      Pool: number
    }>
  }>
  calculatedRating?: number
  nearestArena?: {
    name?: string
    slug?: string
    location?: string
    arenaImage?: any
  }
}

// Export FoodReview type
export interface FoodReview {
  _id: string
  title?: string
  slug?: string
  date?: string
  updatedAt?: string
  location?: string
  diningType?: 'dinein' | 'takeout' | 'quickbite'
  coverImage?: any
  seoExcerpt?: string
  /** One-line "Our take" under the photos; falls back to seoExcerpt */
  verdictHeadline?: string
  tip?: any[]
  individualFoodRating?: any[]
  heroPhotos?: GalleryImageItem[] // Hero block (first = large), max 5
  gallery?: any[]
  youtube?: string
  foodRating?: any
  takeoutRating?: any
  quickBiteRating?: any
  positives?: string[]
  negatives?: string[]
  verdict?: any[]
  content?: any[]
  faqs?: Faq[]
  tags?: string[]
  priceTier?: string | null
  revisitCount?: number
  revisits?: Array<{
    visitDate: string
    summary?: string
    headline?: string
    highlights?: string[]
    notes?: any[]
    photos?: GalleryImage[]
    foodRatingUpdates?: Partial<{
      Flavor_and_Taste: number
      Food_Value: number
      Restaurant_Service: number
      Memorability: number
      Presentation_on_Plate: number
      Restaurant_Cleanliness: number
      Restaurant_Location: number
    }>
    takeoutRatingUpdates?: Partial<{
      tasteAndFlavor: number
      foodValue: number
      overallSatisfaction: number
      presentation: number
      packaging: number
      accuracy: number
    }>
    quickBiteRatingUpdates?: Partial<{
      flavor: number
      value: number
      getAgain: number
      waitTime: number
    }>
  }>
  calculatedRating?: number
  nearestArena?: {
    name?: string
    slug?: string
    location?: string
    arenaImage?: any
  }
}

// Unified content type for independent schemas (no legacy posts)
export interface IndependentContentItem {
  _id: string
  title?: string
  slug?: string
  date?: string
  location?: string
  coverImage?: any
  contentType: 'guide' | 'hotelReview' | 'foodReview'
  category?: string // for guides and hotel reviews
  diningType?: 'dinein' | 'takeout' | 'quickbite' // for food reviews only
}

// Response type for latest independent content query
export interface LatestIndependentContentResponse {
  allContent: IndependentContentItem[]
}

export const settingsQuery = groq`*[_type == "settings"][0]`

// REMOVED: Legacy indexQuery - replaced by latestIndependentContentQuery

// Combined latest content query that merges and sorts all independent content types
export const latestIndependentContentQuery = groq`
{
  "allContent": [
    ...*[_type == "guide" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) [0...10] {
      ${guideCardFields},
      _type
    },
    ...*[_type == "hotelReview" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) [0...10] {
      ${hotelCardFields},
      _type
    },
    ...*[_type == "foodReview" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) [0...10] {
      ${foodCardFields},
      _type
    }
  ] | order(date desc) [0...6]
}`

// Post Slugs and Single Post Fetching (Generic)
// REMOVED: Legacy post queries - replaced by independent schema queries
// postSlugsQuery -> use hotelReviewSlugsQuery/foodReviewSlugsQuery/guideSlugsQuery
// postBySlugQuery -> use hotelReviewBySlugQuery/foodReviewBySlugQuery/guideBySlugQuery
// postAndMoreStoriesQuery -> use specific schema queries with related content

// REMOVED: Legacy linkType-specific queries - replaced by independent schema queries
// hotelSlugsQuery -> hotelReviewSlugsQuery
// storySlugsQuery -> guideSlugsQuery
// foodSlugsQuery -> foodReviewSlugsQuery
// hotelBySlugQuery -> hotelReviewBySlugQuery
// storyBySlugQuery -> guideBySlugQuery
// foodBySlugQuery -> foodReviewBySlugQuery

// REMOVED: Legacy linkType-specific related and collection queries
// hotelAndMoreQuery -> hotelReviewAndMoreQuery (if needed)
// storyAndMoreQuery -> guideAndMoreQuery (if needed)
// foodAndMoreQuery -> foodReviewAndMoreQuery (if needed)
// allHotelsQuery -> allHotelReviewsQuery
// allFoodQuery -> allFoodReviewsQuery
// allStoriesQuery -> allGuidesQuery

// Global Search Query - Searches across all independent schemas.
// `excerpt2` is the old hidden "summary" field on hotels and food (rich text,
// not shown on the site); it's searched via pt::text() but never fetched.
// $terms is one prefix pattern per word (e.g. ["las*", "vegas*"]); `match`
// requires every term, and matching against an array of fields lets the words
// be spread across them ("conrad luxury" = title + category). score() ranks
// title hits highest; each type is capped at `limit`.
// $ids adds documents that match in a way text can't, e.g. every review in the
// US for "United States" (lib/countrySearch.ts); pass [] for a plain search.
const buildGlobalSearchQuery = (limit: number) => groq`
{
  "hotels": *[_type == "hotelReview" && (!defined(publishedAt) || publishedAt <= now()) &&
    ([title, location, pt::text(excerpt2), category, array::join(tags, " ")] match $terms || _id in $ids)
  ] | score(
    boost(title match $terms, 3),
    boost(location match $terms, 2),
    pt::text(excerpt2) match $terms,
    tags[] match $terms
  ) | order(_score desc, date desc)[0...${limit}] {
    ${hotelCardFields},
    _score,
    "_contentType": "hotel"
  },
  "food": *[_type == "foodReview" && (!defined(publishedAt) || publishedAt <= now()) &&
    ([title, location, pt::text(excerpt2), diningType, array::join(tags, " ")] match $terms || _id in $ids)
  ] | score(
    boost(title match $terms, 3),
    boost(location match $terms, 2),
    pt::text(excerpt2) match $terms,
    tags[] match $terms
  ) | order(_score desc, date desc)[0...${limit}] {
    ${foodCardFields},
    _score,
    "_contentType": "food"
  },
  "guides": *[_type == "guide" && (!defined(publishedAt) || publishedAt <= now()) &&
    ([title, location, summary, category, array::join(tags, " ")] match $terms || _id in $ids)
  ] | score(
    boost(title match $terms, 3),
    boost(location match $terms, 2),
    summary match $terms,
    tags[] match $terms
  ) | order(_score desc, date desc)[0...${limit}] {
    ${guideCardFields},
    _score,
    "_contentType": "guide"
  },
  "arenas": *[_type == "arenas" && visited == true &&
    ([name, location, array::join(gallery[].name, " ")] match $terms || _id in $ids)
  ] | score(
    boost(name match $terms, 3),
    boost(location match $terms, 2),
    gallery[].name match $terms
  ) | order(_score desc, date desc)[0...${limit}] {
    ${arenaFields},
    _score,
    "title": name,
    "_contentType": "arena"
  },
  "cruises": *[_type == "cruiseReview" && (!defined(publishedAt) || publishedAt <= now()) &&
    ([title, shipName, cruiseLine, itineraryName, region, departurePort] match $terms || _id in $ids)
  ] | score(
    boost(shipName match $terms, 3),
    boost(title match $terms, 2),
    boost(cruiseLine match $terms, 2),
    itineraryName match $terms,
    region match $terms,
    departurePort match $terms
  ) | order(_score desc, sailingDate desc)[0...${limit}] {
    _id,
    title,
    "slug": slug.current,
    shipName,
    cruiseLine,
    nights,
    "date": sailingDate,
    "coverImage": coalesce(coverImage, heroPhotos[0]) { asset, hotspot, crop },
    cruiseRating,
    _score,
    "_contentType": "cruise"
  }
}`

export const globalSearchQuery = buildGlobalSearchQuery(50)
// A whole country can hold far more than 50 of one type
export const countrySearchQuery = buildGlobalSearchQuery(500)

// Where each published review is, for lib/countrySearch.ts (a cruise counts
// where it departs from)
export const searchPlacesQuery = groq`
  *[(
    (_type in ["hotelReview", "foodReview", "guide", "cruiseReview"] && (!defined(publishedAt) || publishedAt <= now())) ||
    (_type == "arenas" && visited == true)
  ) && defined(coalesce(location, departurePort))] {
    _id,
    location,
    departurePort
  }
`

// Splits free text into lowercase search words (max 8), dropping punctuation.
export const toSearchWords = (query: string): string[] =>
  query
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .slice(0, 8)

// Turns free text into globalSearchQuery's $terms: one prefix pattern per word.
export const toSearchTerms = (query: string): string[] =>
  toSearchWords(query).map((word) => `${word}*`)

// Small query for the nav search box's as-you-type suggestions. Matches the
// name or the city (so "chicago" finds United Center), plus a cruise's ship
// and line. Arenas get a boost: the arena quest is what most people search for.
export const searchSuggestionsQuery = groq`
  *[(
    (_type in ["hotelReview", "foodReview", "guide", "cruiseReview"] && (!defined(publishedAt) || publishedAt <= now())) ||
    (_type == "arenas" && visited == true)
  ) && [title, name, location, shipName, cruiseLine] match $terms]
  | score(
    boost(title match $terms, 2),
    boost(name match $terms, 2),
    boost(shipName match $terms, 2),
    cruiseLine match $terms,
    location match $terms,
    boost(_type == "arenas", 3)
  )
  | order(_score desc, coalesce(date, sailingDate) desc)[0...6] {
    _id,
    _type,
    "title": coalesce(shipName, title, name),
    location,
    cruiseLine,
    nights,
    "slug": slug.current
  }
`

// REMOVED: Legacy weighted queries - replaced by new weighted calculation functions
// topWeightedHotelsQuery -> getTopWeightedHotelReviews() in sanity.client.ts
// topWeightedFoodQuery -> getTopWeightedFoodReviews() in sanity.client.ts

// --- PAGINATION QUERIES ---
// LEGACY QUERIES REMOVED - Use independent schema queries instead:
// - For hotels: Use hotelReviewsQuery with slice parameters
// - For food: Use foodReviewsQuery with slice parameters
// - For guides: Use guidesQuery with slice parameters
// - For all content: Use latestIndependentContentQuery with slice parameters

// ------------------------------
// 9. Interfaces
// ------------------------------

export interface ProsConsVerdict {
  positives?: string // Adjust type based on your schema
  negatives?: string // Adjust type based on your schema
  verdict?: string // Adjust type based on your schema
}

export interface Author {
  name?: string
  picture?: any // Consider more specific type e.g., SanityImageObject
}

export interface Recommendation {
  _id: string
  title?: string
  recommendations?: {
    post?: {
      _id: string // Add _id
      // author?: Author // Maybe not needed for recommendation link
      // date?: string // Maybe not needed
      // current?: string // Not applicable here
      title?: string
      // excerpt2?: any // Maybe not needed
      // category?: string // Maybe not needed
      slug?: { current: string }
      coverImage?: any // SanityImageObject
      location?: string
      linkType?: string
    }
  }[]
  listType?: string
}

export interface Essential {
  _id: string
  name?: string
  link?: string
  date?: string
  description?: any
  productImage?: {
    _type: 'image'
    hotspot?: any
    crop?: any
    asset?: {
      _id: string
      metadata?: {
        lqip?: string
        dimensions?: { width: number; height: number }
      }
    }
  }
  recommend?: boolean
  price?: number
  /** Travel Gear page group (lib/gearSections) */
  section?: string
  tripType?: string[]
  whyWePack?: string
  /** Opens under the card on the Travel Gear page */
  howWeUseIt?: string
  /** Shown as "Must pack" */
  featured?: boolean
  affiliate?: boolean
}

// --- Image Gallery Item Interface ---
export interface GalleryImageItem {
  _key?: string
  asset?: {
    _ref: string
    _type: 'reference'
    metadata?: {
      dimensions?: {
        width: number
        height: number
      }
      lqip?: string
    }
  }
  alt?: string
  caption?: string // Optional caption for image gallery items
}

// UPDATED Arena Interface - optimized for listing page
export interface Arena {
  _id: string
  name?: string
  slug?: string
  arenaImage?: any // SanityImageObject
  teams?: {
    name?: string
    asset?: { _id: string }
    hotspot?: any
    crop?: any
  }[] // First 2 team logos (listing only)
  heroPhotos?: GalleryImageItem[] // Hero block (first = large), max 5
  gallery?: any[] // Full gallery for detailed pages (teams/logos)
  imageGallery?: GalleryImageItem[] // New flexible image gallery with captions
  photoGallerySection?: {
    mainImage?: any // SanityImageObject
    otherImages?: any[] // SanityImageObject[]
  }
  location?: string
  excerpt?: string
  buildDate?: string
  venueNote?: string
  capacity?: number
  videoUrl?: string
  /** The arena's name today, when it was renamed after our visit */
  currentName?: string
  /** One-line "Our take" under the photos (optional) */
  verdictHeadline?: string
  updatedAt?: string
  faqs?: { question: string; answer: string }[]
  prosConsVerdict?: {
    positives?: any
    negatives?: any
    verdict?: any
  }
  arenaReview?:
    | {
        transportation?: number
        walkability?: number
        vibes?: number
        view?: number
        seatComfort?: number
        food?: number
      }
    | any // Or use 'any' or PortableTextBlock if it's simple content
  visited?: boolean
  date?: string
  revisitCount?: number
  revisits?: Array<{
    visitDate: string
    notes?: any[]
    ratingUpdates?: Partial<{
      transportation: number
      walkability: number
      seatComfort: number
      food: number
      view: number
      vibes: number
    }>
  }>
  arenaFoodItems?: any[]
  hotelStays?: Array<{
    visitDate?: string
    hotel?: {
      title?: string
      slug?: string
      location?: string
      category?: string
      coverImage?: any
      hotelRating?: Record<string, number>
    }
    hotelName?: string
    nightsStayed?: number
  }>
  viewFromSeat?: Array<{
    _key?: string
    seatInfo?: string
    seatType?: string
    ticketPrice?: number
    seatVideoUrl?: string
    photos?: GalleryImageItem[]
  }>
}

// Base interface for common Post fields
interface BasePost {
  _id: string
  title?: string
  coverImage?: any // SanityImageObject
  date?: string
  excerpt2?: string
  author?: Author
  slug?: string // Note: slug is projected as string, not object here
  content?: any // PortableTextBlock
  youtube?: any // Specific type if available
  location?: string
  linkType?: 'hotel' | 'food' | 'story' | string // Use specific types + string fallback
  positives?: any // PortableTextBlock
  negatives?: any // PortableTextBlock
  verdict?: any // PortableTextBlock
  gallery?: any[] // SanityImageObject[]
  // color?: string // Removed if not used
  category?: string
  tip?: string
  showRating?: boolean // This seems like a presentation concern, maybe remove from data?
}

// Interface combining BasePost with all possible specific fields
// Used for generic fetching where type might be mixed or unknown upfront
export interface Post extends BasePost {
  // Hotel specific (optional)
  room?: any
  internetSpeed?: number
  techRating?: any
  roomAmenities?: any
  hotelRating?: {
    internetSpeed?: number
    Internet_Speed?: number
    Value?: number
    Gym?: number
    Service?: number
    Room_Cleanliness?: number
    Bed_Comfort?: number
    Room_Amenities?: number
    Pool?: number
    Location?: number
  }
  // Food specific (optional)
  foodRating?: {
    Flavor_and_Taste?: number
    Food_Value?: number
    Restaurant_Location?: number
    Presentation_on_Plate?: number
    Restaurant_Service?: number
    Memorability?: number
    Restaurant_Cleanliness?: number
  }
  takeoutRating?: {
    // Optional if defined
    tasteAndFlavor?: number
    presentation?: number
    accuracy?: number
    packaging?: number
    overallSatisfaction?: number
    foodValue?: number
  }
  quickBiteRating?: {
    flavor?: number
    value?: number
    getAgain?: number
    waitTime?: number
  }
  diningType?: 'dinein' | 'takeout' | 'quickbite'
  individualFoodRating?: any // Needs definition if used

  // Calculated fields (optional, added by specific queries)
  weightedAverageRating?: number
  totalAverageRating?: number
}

// Specific type interfaces (can extend BasePost or Post)
export interface Story extends BasePost {
  // No story-specific fields defined yet
}

export interface Food extends BasePost {
  foodRating?: Post['foodRating'] // Reuse from Post
  takeoutRating?: Post['takeoutRating'] // Reuse from Post
  quickBiteRating?: Post['quickBiteRating'] // Reuse from Post
  diningType?: Post['diningType'] // Reuse from Post
}

export interface Hotel extends BasePost {
  room?: Post['room']
  internetSpeed?: Post['internetSpeed']
  techRating?: Post['techRating']
  roomAmenities?: Post['roomAmenities']
  hotelRating?: Post['hotelRating']
}

// Settings Interface
export interface Settings {
  title?: string
  description?: any[] // PortableTextBlock[]
  ogImage?: {
    asset: any
    title?: string
  }
  featuredVideo?: {
    url?: string
    title?: string
    category?: string
    description?: string
  }
}

// --- City hub pages ---
// Lean list of every published hotel for the /hotels page (cards only; the
// score is computed at build time in lib/hotelListing.ts). No LQIP blobs.
export const hotelListingQuery = groq`
  *[_type == "hotelReview" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    _id,
    title,
    "slug": slug.current,
    location,
    category,
    date,
    "coverImage": coalesce(coverImage, heroPhotos[0]) { asset, hotspot, crop },
    hotelRating,
    internetSpeed,
    revisits[] { visitDate, ratingUpdates }
  }
`

// Lean list of every published guide for /guides and "More guides" (cards
// only; reading time is computed from the text in lib/guideListing.ts)
export const guideListingQuery = groq`
  *[_type == "guide" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    _id,
    title,
    "slug": slug.current,
    category,
    location,
    date,
    summary,
    "coverImage": coalesce(coverImage, heroPhotos[0]) { asset, hotspot, crop },
    "content": content[_type in ["block", "callout", "mediaWithText"]] {
      _type,
      children[] { text },
      text[] { _type, children[] { text } }
    }
  }
`

// Lean list of every published food review for the /food page (cards only;
// the score is computed at build time in lib/foodListing.ts). No LQIP blobs.
export const foodListingQuery = groq`
  *[_type == "foodReview" && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) {
    _id,
    title,
    "slug": slug.current,
    location,
    diningType,
    date,
    "coverImage": coalesce(coverImage, heroPhotos[0]) { asset, hotspot, crop },
    foodRating,
    takeoutRating,
    quickBiteRating,
    revisits[] { visitDate, foodRatingUpdates, takeoutRatingUpdates, quickBiteRatingUpdates }
  }
`

// Lean list of every published cruise review for /cruises (cards only; the
// score is computed at build time in lib/cruiseListing.ts)
export const cruiseListingQuery = groq`
  *[_type == "cruiseReview" && (!defined(publishedAt) || publishedAt <= now())] | order(sailingDate desc) {
    _id,
    title,
    "slug": slug.current,
    shipName,
    cruiseLine,
    lineTier,
    nights,
    sailingDate,
    "coverImage": coalesce(coverImage, heroPhotos[0]) { asset, hotspot, crop },
    cruiseRating
  }
`

// Arenas whose location matches a review's city (e.g. "Las Vegas, NV"),
// for the "Going to a game?" box on review pages
export const arenasInLocationQuery = groq`
  *[_type == "arenas" && lower(location) == lower($location)] | order(name asc) {
    name,
    "slug": slug.current,
    location
  }
`

export const allArenaLocationsQuery = groq`
  array::unique(*[_type == "arenas" && defined(location) && location != ""][].location)
`

// Every place with a location, so city pages can match them in code
// (lib/cityMatch.ts) however the location was typed
export const cityLocationsQuery = groq`
  *[_type in ["arenas", "hotelReview", "foodReview", "guide"] && defined(location)
    && (!defined(publishedAt) || publishedAt <= now())] { _id, _type, location }
`

export const cityPageQuery = groq`{
  "arenas": *[_type == "arenas" && _id in $ids] | order(visited desc, name asc) {
    _id,
    name,
    "slug": slug.current,
    location,
    visited,
    excerpt,
    "arenaImage": coalesce(arenaImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    arenaReview { transportation, walkability, vibes, view, seatComfort, food }
  },
  "hotels": *[_type == "hotelReview" && _id in $ids] | order(date desc) {
    _id,
    title,
    "slug": slug.current,
    location,
    category,
    seoExcerpt,
    "coverImage": coalesce(coverImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    hotelRating,
    internetSpeed,
    revisits[] { visitDate, ratingUpdates }
  },
  "food": *[_type == "foodReview" && _id in $ids] | order(date desc) {
    _id,
    title,
    "slug": slug.current,
    location,
    diningType,
    seoExcerpt,
    "coverImage": coalesce(coverImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    foodRating,
    takeoutRating,
    quickBiteRating,
    revisits[] { visitDate, foodRatingUpdates, takeoutRatingUpdates, quickBiteRatingUpdates }
  },
  "guides": *[_type == "guide" && _id in $ids] | order(date desc) [0...3] {
    _id,
    title,
    "slug": slug.current,
    location,
    category,
    summary,
    "coverImage": coalesce(coverImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    }
  }
}`

export interface CityPageData {
  arenas: Array<{
    _id: string
    name?: string
    slug?: string
    location?: string
    visited?: boolean
    excerpt?: string
    arenaImage?: any
    arenaReview?: {
      transportation?: number
      walkability?: number
      vibes?: number
      view?: number
      seatComfort?: number
      food?: number
    }
  }>
  hotels: Array<{
    _id: string
    title?: string
    slug?: string
    location?: string
    category?: string
    seoExcerpt?: string
    coverImage?: any
    /** Overall score worked out at build time (lib/hotelListing) */
    rating?: ListingRating
  }>
  food: Array<{
    _id: string
    title?: string
    slug?: string
    location?: string
    diningType?: 'dinein' | 'takeout' | 'quickbite'
    seoExcerpt?: string
    coverImage?: any
    /** Overall score worked out at build time (lib/foodListing) */
    rating?: ListingRating
  }>
  guides: Array<{
    _id: string
    title?: string
    slug?: string
    location?: string
    category?: string
    summary?: string
    coverImage?: any
  }>
}

// --- Homepage arena highlights (visited only, max 6, newest first) ---
export const visitedArenasHighlightQuery = groq`
  *[_type == "arenas" && visited == true] | order(date desc) {
    _id,
    name,
    "slug": slug.current,
    location,
    date,
    "arenaImage": coalesce(arenaImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    // The homepage picks the sharpest of these (the card image is often small)
    heroPhotos[] {
      _key, alt, hotspot, crop,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    arenaReview {
      transportation,
      walkability,
      vibes,
      view,
      seatComfort,
      food
    },
    revisits[] {
      visitDate,
      ratingUpdates {
        transportation,
        walkability,
        vibes,
        view,
        seatComfort,
        food
      }
    }
  }
`

// Arenas still to visit, for the quest progress in the homepage hero
export const arenasToGoQuery = groq`
  *[_type == "arenas" && visited != true] | order(name asc) { location }
`

export interface ArenaHighlightCard {
  _id: string
  name?: string
  slug?: string
  location?: string
  date?: string
  arenaImage?: any
  heroPhotos?: any[]
  arenaReview?: {
    transportation?: number
    walkability?: number
    vibes?: number
    view?: number
    seatComfort?: number
    food?: number
  }
  revisits?: any[]
  displayRating?: {
    average: string
    /** Unrounded average, used to rank arenas the same way /arenas does */
    averageRaw?: number
    textRating: string
    color: string
  }
}

// --- Lightweight food reviews linked to a specific arena (for arena pages) ---
export const foodReviewsByArenaQuery = groq`
  *[_type == "foodReview" && nearestArena._ref == $arenaId
    && (!defined(publishedAt) || publishedAt <= now())] | order(date desc) [0...4] {
    _id,
    title,
    "slug": slug.current,
    location,
    diningType,
    seoExcerpt,
    "coverImage": coalesce(coverImage, heroPhotos[0]) {
      ...,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    }
  }
`

export interface ArenaFoodReviewCard {
  _id: string
  title?: string
  slug?: string
  location?: string
  diningType?: 'dinein' | 'takeout' | 'quickbite'
  seoExcerpt?: string
  coverImage?: any
}

// --- IMPORTANT ---
// The code above defines the GROQ query *strings*.
// You still need to create the actual asynchronous functions
// (like getArenaBySlug and getAllArenaSlugs) in your
// `lib/sanity.client.ts` file. Those functions will import
// these query strings (arenaBySlugQuery, arenaSlugsQuery)
// and use your configured Sanity client instance (`client.fetch(...)`)
// to execute them.

// ------------------------------
// Cruise Review Queries
// ------------------------------

const cruiseImage = groq`{
  ...,
  asset->{ _id, metadata { lqip, dimensions { width, height } } }
}`

// Every field the review page shows; images and menu files are expanded so
// the page can draw them without another request
export const cruiseReviewFields = groq`
  ...,
  "slug": slug.current,
  "updatedAt": _updatedAt,
  "coverImage": coalesce(coverImage, heroPhotos[0]) ${cruiseImage},
  heroPhotos[] ${cruiseImage},
  gallery[] ${cruiseImage},
  diningVenues[] {
    ...,
    bestDishPhoto ${cruiseImage},
    dishes[] { ..., photo ${cruiseImage} },
    "menu": menu[] { "url": asset->url, "mimeType": asset->mimeType }
  },
  comparisons[] { ..., "otherReviewSlug": otherReview->slug.current }
`

export const cruiseReviewSlugsQuery = fetchSlugs('cruiseReview')

/** Live cruise reviews for the sitemap: scheduled ones stay out until they go up */
export const cruiseReviewSitemapQuery = `*[_type == "cruiseReview" && defined(slug.current) && (!defined(publishedAt) || publishedAt <= now())]{
  "slug": slug.current,
  "date": _updatedAt
}`

export const cruiseReviewBySlugQuery = fetchDocumentBySlug(
  'cruiseReview',
  cruiseReviewFields,
  'slug.current',
  SCHEDULED_FILTER,
)

type WorthIt = 'yes' | 'once' | 'skip'
type SanityPhoto = { asset?: { _id: string }; alt?: string; [key: string]: any }

export interface CruiseDish {
  _key: string
  name?: string
  rating?: number
  note?: string
  photo?: SanityPhoto
}

export interface CruiseDiningVenue {
  _key: string
  name: string
  venueType?: string
  cost?: 'included' | 'extra' | 'cabin-perk'
  price?: number
  tried?: boolean
  meals?: string[]
  whenVisited?: string
  rating?: number
  worthIt?: WorthIt
  bestDish?: string
  bestDishPhoto?: SanityPhoto
  worstDish?: string
  dishes?: CruiseDish[]
  review?: string
  menu?: { url: string; mimeType?: string }[]
}

export interface CruiseReview {
  _id: string
  title: string
  slug: string
  updatedAt?: string
  publishedAt?: string
  cruiseLine?: string
  shipName?: string
  cabinType?: string
  cabinNumber?: string
  lineTier?: 'contemporary' | 'premium' | 'upscale' | 'luxury'
  sailingDate?: string
  nights?: number
  itineraryName?: string
  region?: string
  departurePort?: string
  coverImage?: any
  heroPhotos?: any[]
  gallery?: any[]
  youtube?: string
  /** YYYY-MM-DD, when the video went up on YouTube */
  youtubeUploadDate?: string
  videos?: { _key: string; url: string; title?: string; section?: string }[]
  verdictHeadline?: string
  seoExcerpt?: string
  disclosure?: string
  reviewedBy?: string[]
  shipFacts?: {
    shipClass?: string
    yearBuilt?: number
    lastRefurb?: number
    grossTonnage?: number
    guestsDouble?: number
    guestsMax?: number
    crew?: number
    decks?: number
    sisterShips?: string[]
    sisterDifferences?: string
    factsChecked?: boolean
  }
  vibe?: {
    dressCodeStyle?: 'none' | 'relaxed' | 'formal'
    dressUpNights?: string
    dressUpEnforced?: 'yes' | 'no'
    dressCodeNote?: string
    crowd?: string[]
    crowdAge?: string
    nightlife?: string
  }
  cabinTake?: string
  cabin?: {
    deck?: number
    position?: 'forward' | 'midship' | 'aft'
    sizeSqFt?: number
    balconySqFt?: number
    above?: string
    below?: string
    noiseAbove?: string
    noiseBelow?: string
    noiseNeighbors?: string
    noiseHallway?: string
    bedFeel?: string
    topper?: 'yes' | 'no'
    shower?: string
    showerSize?: string
    splitBathroom?: 'yes' | 'no'
    storage?: string
    plugTypes?: string[]
    outletCount?: string
    outletPlaces?: string[]
    bedOutlets?: string
    usb?: 'yes' | 'no'
    bedUsb?: 'yes' | 'no'
    motion?: string
    notes?: string
    balconyNotes?: string
    liked?: string[]
    disliked?: string[]
    tips?: string[]
  }
  perks?: { program?: string; included?: string[]; notIncluded?: string[] }
  valueTake?: string
  guests?: number
  costItems?: {
    _key: string
    label: string
    costType?: string
    amount: number
    regularPrice?: number
    bookedWhen?: 'pre-cruise' | 'onboard'
    includesGratuity?: boolean
    worthIt?: WorthIt
    note?: string
  }[]
  inclusionAudit?: { frictionFree?: string[]; traps?: string[] }
  packageComparisons?: {
    _key: string
    title: string
    optionA?: { label?: string; items?: { label?: string; amount?: number }[] }
    optionB?: { label?: string; items?: { label?: string; amount?: number }[] }
    winner?: 'a' | 'b'
    breakEven?: string
    verdict?: string
  }[]
  moneyTips?: string[]
  diningTake?: string
  diningVenues?: CruiseDiningVenue[]
  diningWatchOuts?: string[]
  entertainmentTake?: string
  attractions?: {
    _key: string
    name: string
    tried?: boolean
    cost?: 'included' | 'extra'
    price?: number
    reservationNeeded?: boolean
    waitTime?: string
    rating?: number
    note?: string
  }[]
  shows?: {
    _key: string
    name: string
    showType?: string
    venue?: string
    bookingNeeded?: boolean
    arriveEarly?: string
    rating?: number
    note?: string
  }[]
  crowdsTake?: string
  crowdHotSpots?: { _key: string; place: string; peakTimes?: string; tip?: string }[]
  reservationTips?: string[]
  sportsFitness?: {
    gamesWatched?: { _key: string; league?: string; game?: string; venue?: string; access?: 'free' | 'paid'; note?: string }[]
    basketballCourt?: { available?: boolean; location?: string; setting?: string; size?: string; condition?: string; busy?: string }
    runningTrack?: { available?: boolean; lapsPerMile?: number; bestTime?: string; note?: string }
    gym?: { heaviestDumbbell?: number; equipment?: string; peakHours?: string; bestTime?: string; etiquette?: string }
  }
  portsTake?: string
  itinerary?: {
    _key: string
    day: number
    port: string
    stopType?: 'embarkation' | 'sea' | 'docked' | 'tendered' | 'overnight' | 'debarkation'
    arrive?: string
    depart?: string
    allAboard?: string
    tenderWait?: string
    whatWeDid?: string
    excursionType?: string
    tip?: string
  }[]
  gettingThere?: {
    airport?: string
    terminal?: string
    transfer?: string
    transferMinutes?: number
    transferCost?: number
    whyThisAirport?: string
  }
  embarkation?: { lines?: string; minutesToBoard?: number; tips?: string[] }
  debarkation?: { method?: 'self-assist' | 'assigned'; facialRecognition?: string; minutesToExit?: number; tips?: string[] }
  wifi?: {
    usage?: 'bought' | 'included' | 'both' | 'none'
    plan?: 'basic' | 'premium'
    planName?: string
    devices?: string
    sharingRule?: 'one-at-a-time' | 'per-device' | 'shared'
    verdict?: 'great' | 'good' | 'slow' | 'unusable'
    verdictNote?: string
    testPostUrl?: string
  }
  cruiseRating?: Record<string, number | undefined>
  positives?: string[]
  negatives?: string[]
  verdict?: any[]
  wouldSailAgain?: 'yes' | 'conditional' | 'maybe' | 'no'
  wouldSailAgainNote?: string
  bookItIf?: string[]
  skipItIf?: string[]
  bestFor?: string[]
  comparisons?: {
    _key: string
    otherShip: string
    otherReviewSlug?: string
    rows?: { _key: string; metric?: string; thisShip?: string; otherShip?: string; edge?: string }[]
  }[]
  faqs?: { _key: string; question: string; answer: string }[]
  tags?: string[]
}
