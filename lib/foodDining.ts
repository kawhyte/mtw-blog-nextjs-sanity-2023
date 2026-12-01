// One place for everything that changes with a food review's dining type:
// which rating object it uses, its weights, its labels and its badge text.

import {
  FOOD_WEIGHTS,
  QUICKBITE_WEIGHTS,
  TAKEOUT_WEIGHTS,
} from './ratingWeights'

export type DiningType = 'dinein' | 'takeout' | 'quickbite'

type Ratings = Record<string, number | undefined>

export const DINING_TYPE_LABELS: Record<DiningType, string> = {
  dinein: 'Dine-in',
  takeout: 'Takeout',
  quickbite: 'Quick Bite',
}

/** "Dine-in", "Takeout" or "Quick Bite"; anything unknown reads as Dine-in */
export const diningTypeLabel = (diningType?: string | null): string =>
  DINING_TYPE_LABELS[diningType as DiningType] ?? DINING_TYPE_LABELS.dinein

export type FoodWeights =
  typeof FOOD_WEIGHTS | typeof TAKEOUT_WEIGHTS | typeof QUICKBITE_WEIGHTS

export const foodWeightsFor = (diningType?: string | null): FoodWeights =>
  diningType === 'takeout'
    ? TAKEOUT_WEIGHTS
    : diningType === 'quickbite'
      ? QUICKBITE_WEIGHTS
      : FOOD_WEIGHTS

/**
 * Weights for a rating object when the dining type isn't known, worked out
 * from its field names (each dining type uses its own field names).
 */
export function foodWeightsForRating(
  ratings: Ratings | null | undefined,
  diningType?: string | null,
): FoodWeights {
  if (diningType === 'takeout' || diningType === 'quickbite') {
    return foodWeightsFor(diningType)
  }
  const keys = Object.keys(ratings ?? {})
  const has = (weights: object) => keys.some((k) => k in weights)
  if (has(QUICKBITE_WEIGHTS)) return QUICKBITE_WEIGHTS
  if (has(TAKEOUT_WEIGHTS)) return TAKEOUT_WEIGHTS
  return FOOD_WEIGHTS
}

interface FoodRatings {
  diningType?: string | null
  foodRating?: unknown
  takeoutRating?: unknown
  quickBiteRating?: unknown
}

/** The rating object a review is scored on, for its dining type */
export function baseFoodRating(review: FoodRatings): Ratings | undefined {
  const rating =
    review.diningType === 'takeout'
      ? review.takeoutRating
      : review.diningType === 'quickbite'
        ? review.quickBiteRating
        : review.foodRating
  return (rating ?? undefined) as Ratings | undefined
}

interface RevisitRatings {
  foodRatingUpdates?: unknown
  takeoutRatingUpdates?: unknown
  quickBiteRatingUpdates?: unknown
}

/** A revisit's changed scores, for the review's dining type */
export function revisitFoodUpdates(
  diningType: string | null | undefined,
  revisit: RevisitRatings,
): Ratings | undefined {
  const updates =
    diningType === 'takeout'
      ? revisit.takeoutRatingUpdates
      : diningType === 'quickbite'
        ? revisit.quickBiteRatingUpdates
        : revisit.foodRatingUpdates
  return (updates ?? undefined) as Ratings | undefined
}
