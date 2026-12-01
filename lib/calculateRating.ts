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

// Same colours as arenas (lib/calculateArenaRating.ts) so every review type matches
const ratingColorMap: { [threshold: number]: string } = {
  9: '#34D319', // Excellent - bright green
  8: '#4ADE99', // Great - mint green
  7: '#FBBF24', // Good - yellow
  5.5: '#F97316', // Fair - orange
  3: '#EF4444', // Poor - red
  0: '#991B1B', // Horrible - dark red
}

// White text only for Horrible dark red; all others use dark text
const ratingTextColorMap: { [threshold: number]: string } = {
  9: '#111827',
  8: '#111827',
  7: '#111827',
  5.5: '#111827',
  3: '#111827',
  0: '#ffffff',
}

// Pre-computed at module scope, avoids re-sorting on every call
const _sortedDefaultThresholds = Object.keys(defaultRatingThresholds)
  .map(Number)
  .sort((a, b) => b - a)

const _sortedDefaultColors = Object.keys(ratingColorMap)
  .map(Number)
  .sort((a, b) => b - a)

const _sortedDefaultTextColors = Object.keys(ratingTextColorMap)
  .map(Number)
  .sort((a, b) => b - a)

export function calculateRating(
  ratingObject: RatingObject,
  weights: RatingWeights,
  ratingThresholds: RatingThresholds = defaultRatingThresholds,
): RatingResult {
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
   */
  const excludableHotelAmenities = ['Pool', 'Gym', 'Internet_Speed']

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
        rating === 0 && excludableHotelAmenities.includes(key)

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
    ratingThresholds === defaultRatingThresholds
      ? _sortedDefaultThresholds
      : Object.keys(ratingThresholds)
          .map(Number)
          .sort((a, b) => b - a)

  let textRating =
    ratingThresholds[sortedThresholds[sortedThresholds.length - 1]]

  for (const threshold of sortedThresholds) {
    if (shownRating >= threshold) {
      textRating = ratingThresholds[threshold]
      break
    }
  }

  let color: string | undefined
  for (const threshold of _sortedDefaultColors) {
    if (shownRating >= threshold) {
      color = ratingColorMap[threshold]
      break
    }
  }

  let textColor: string | undefined
  for (const threshold of _sortedDefaultTextColors) {
    if (shownRating >= threshold) {
      textColor = ratingTextColorMap[threshold]
      break
    }
  }

  return {
    numericalRating,
    displayRating,
    textRating,
    color,
    textColor,
  }
}
