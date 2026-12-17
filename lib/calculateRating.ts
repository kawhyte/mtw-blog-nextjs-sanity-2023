import {
  FOOD_WEIGHTS,
  QUICKBITE_WEIGHTS,
  TAKEOUT_WEIGHTS,
} from './ratingWeights'

interface RatingObject {
  [key: string]: number | undefined
}

interface RatingWeights {
  [key: string]: number
}

interface RatingThresholds {
  [threshold: number]: string
}

export interface RatingResult {
  numericalRating: number
  displayRating: string // 5-point formatted string, e.g. "4.3"
  textRating: string
  color?: string
  textColor?: string
}

// Thresholds operate on the 10-point scale stored in the database
const defaultRatingThresholds: RatingThresholds = {
  9: 'Excellent',
  8: 'Great',
  7: 'Good',
  5.5: 'Fair',
  3: 'Poor',
  0: 'Horrible',
}

// Restaurants (dine-in, takeout and quick bites) need a 4.6 out of 5 for Excellent, so the
// label stays rare. Every other band matches the default.
export const foodRatingThresholds: RatingThresholds = {
  ...defaultRatingThresholds,
  9: 'Great',
  9.2: 'Excellent',
}

// Same colours as arenas (lib/calculateArenaRating.ts) so every review type
// matches. Keyed by label so a colour always agrees with the label shown.
const ratingColorMap: Record<string, string> = {
  Excellent: '#34D319', // bright green
  Great: '#4ADE99', // mint green
  Good: '#FBBF24', // yellow
  Fair: '#F97316', // orange
  Poor: '#EF4444', // red
  Horrible: '#991B1B', // dark red
}

// White text only for Horrible dark red; all others use dark text
const ratingTextColorMap: Record<string, string> = {
  Horrible: '#ffffff',
}
const DEFAULT_TEXT_COLOR = '#111827'

const sortThresholds = (t: RatingThresholds) =>
  Object.keys(t)
    .map(Number)
    .sort((a, b) => b - a)

// Pre-computed at module scope, avoids re-sorting on every call
const _sortedDefaultThresholds = sortThresholds(defaultRatingThresholds)
const _sortedFoodThresholds = sortThresholds(foodRatingThresholds)

export function calculateRating(
  ratingObject: RatingObject,
  weights: RatingWeights,
  ratingThresholds?: RatingThresholds,
  /** Keys whose 0 counts as a real score here, e.g. Pool at a resort (lib/poolExpected.ts) */
  options?: { countZero?: string[] },
): RatingResult {
  // Restaurant reviews pass FOOD_WEIGHTS, TAKEOUT_WEIGHTS or QUICKBITE_WEIGHTS; give them the
  // stricter Excellent bar unless the caller asked for specific thresholds.
  const isFood =
    weights === FOOD_WEIGHTS ||
    weights === TAKEOUT_WEIGHTS ||
    weights === QUICKBITE_WEIGHTS
  const thresholds =
    ratingThresholds ??
    (isFood ? foodRatingThresholds : defaultRatingThresholds)
  let weightedSum = 0
  let totalWeight = 0

  /**
   * Amenities that treat an exact `0` value as "Not Available" rather than a
   * legitimate rock-bottom score.
   *
   * Preferred signal: leave the Sanity field blank (null/undefined), the
   * `typeof rating !== 'number'` guard above already excludes those safely.
   *
   * This list is a legacy fallback for documents that were saved with `0`
   * before the schema enforced optional fields. Because `shouldExcludeZero`
   * uses strict equality (`=== 0`), a score of `0.1` still flows through as a
   * real (very poor) rating, intentional, so reviewers can tank an amenity
   * without hitting the legacy `0` trap.
   *
   * WARNING: Adding a field here means no reviewer can ever legitimately
   * award a 0/10 for that amenity. Only include fields where `0` carries no
   * meaningful score semantics.
   *
   * Gym is deliberately NOT here (Dec 2026): nearly every hotel has one, so a
   * hotel with no gym scores 0 for it and loses its 5%. A missing pool is
   * still left out, except where a pool is expected (resorts and warm
   * places): callers pass hotelScoreOptions() from lib/poolExpected.ts.
   */
  const excludableHotelAmenities = ['Pool', 'Internet_Speed']

  for (const key in ratingObject) {
    if (
      Object.prototype.hasOwnProperty.call(ratingObject, key) &&
      key in weights
    ) {
      const rating = ratingObject[key]
      const weight = weights[key]

      // Guard against null/undefined/NaN values from unpopulated Sanity fields
      if (typeof rating !== 'number' || isNaN(rating)) continue

      // Strict equality: 0.1 is a real score; only exact 0 triggers legacy exclusion
      const shouldExcludeZero =
        rating === 0 &&
        excludableHotelAmenities.includes(key) &&
        !options?.countZero?.includes(key)

      if (!shouldExcludeZero) {
        weightedSum += rating * weight
        totalWeight += weight
      }
    }
  }

  const numericalRating = totalWeight > 0 ? weightedSum / totalWeight : 0

  // Convert 10-point score to 5-point display value with strict 1-decimal formatting
  const displayRating = (Math.round((numericalRating / 2) * 10) / 10).toFixed(1)

  // Label and colour follow the score readers see, so a displayed 4.0 always
  // says Great. Sorting still uses the exact numericalRating. Arenas work the
  // same way (lib/calculateArenaRating.ts).
  const shownRating = parseFloat(displayRating) * 2

  const sortedThresholds =
    thresholds === defaultRatingThresholds
      ? _sortedDefaultThresholds
      : thresholds === foodRatingThresholds
        ? _sortedFoodThresholds
        : sortThresholds(thresholds)

  let textRating = thresholds[sortedThresholds[sortedThresholds.length - 1]]

  for (const threshold of sortedThresholds) {
    if (shownRating >= threshold) {
      textRating = thresholds[threshold]
      break
    }
  }

  const color = ratingColorMap[textRating]
  const textColor = color
    ? (ratingTextColorMap[textRating] ?? DEFAULT_TEXT_COLOR)
    : undefined

  return {
    numericalRating,
    displayRating,
    textRating,
    color,
    textColor,
  }
}
