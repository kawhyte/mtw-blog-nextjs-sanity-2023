import { calculateRating } from 'lib/calculateRating'
import { foodWeightsForRating } from 'lib/foodDining'
import { HOTEL_WEIGHTS } from 'lib/ratingWeights'
import { ArrowRight } from 'lucide-react'
import { ReactElement, useState } from 'react'

import ProgressRating from './ProgressRating'
import DeltaPill, { roundScore } from './review/DeltaPill'

// Maps a text rating label to design-system Tailwind classes.
// Three semantic bands: success (green) / warning (orange) / destructive (red).
// Both text and bg variants returned so the same mapping drives text labels and the accent bar.
function getRatingClasses(textScore: string): { text: string; bg: string } {
  switch (textScore) {
    case 'Excellent':
    case 'Great':
      return { text: 'text-success', bg: 'bg-success' }
    case 'Good':
    case 'Fair':
      return { text: 'text-warning', bg: 'bg-warning' }
    case 'Poor':
    case 'Horrible':
      return { text: 'text-destructive', bg: 'bg-destructive' }
    default:
      return { text: 'text-muted-foreground', bg: 'bg-muted' }
  }
}

// Helper function to format snake_case and camelCase to Title Case
const formatRatingName = (name: string): string => {
  // Handle camelCase (e.g., "foodValue" -> "Food Value", "tasteAndFlavor" -> "Taste And Flavor")
  if (name.includes('_')) {
    // snake_case handling
    return name
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  } else {
    // camelCase handling
    return name
      .replace(/([a-z])([A-Z])/g, '$1 $2') // Insert space before uppercase letters
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }
}

// Helper function to get display text for amenities that are not available
const getUnavailableText = (name: string): string => {
  const amenityMap: { [key: string]: string } = {
    Pool: 'No Pool',
    Gym: 'No Gym',
    Internet_Speed: 'No Internet',
  }
  return amenityMap[name] || 'Not Available'
}

interface ReviewRatingProps {
  ratings: { [key: string]: number | undefined }
  ratingIcons: { [key: string]: ReactElement }
  title: string
  reviewType?: 'food' | 'hotel' // Add review type to determine weights
  /** 'glance': compact bar grid only (the overall score is shown elsewhere) */
  variant?: 'full' | 'glance'
  /** Display names by rating key, e.g. { Restaurant_Cleanliness: 'Cleanliness' } */
  labels?: Record<string, string>
  /**
   * Glance only: the scores from the first visit, before any revisit
   * updates. When some differ from `ratings`, changed rows get a delta
   * pill and a diff bar, plus a Now / first-visit switch.
   */
  firstVisitRatings?: { [key: string]: number | undefined }
  /** Switch label for the first visit, e.g. "First stay" */
  firstVisitLabel?: string
  /** Where "What changed" links to */
  historyHref?: string
  /** Keys whose 0 counts as a real score, e.g. ['Pool'] at a resort (lib/poolExpected.ts) */
  countZero?: string[]
}

// Bar colour for one category, on the displayed 0 to 5 scale
const glanceBarClass = (score: number) =>
  score >= 4
    ? 'bg-success pastel:bg-pastel-green'
    : score >= 3
      ? 'bg-warning pastel:bg-pastel-butter'
      : 'bg-destructive pastel:bg-pastel-peach'

const OPTIONAL_AMENITIES = ['Pool', 'Gym', 'Internet_Speed']

// A missing gym always counts as 0 in the score (see lib/calculateRating.ts),
// so it shows 0.0 rather than N/A. A missing pool joins it via `countZero`
// where one is expected (lib/poolExpected.ts).
const COUNTED_WHEN_MISSING = ['Gym']

/** Rating rows worth showing (no Mbps value, no empty scores) */
const ratingRows = (ratings: { [key: string]: number | undefined }) =>
  Object.entries(ratings).filter(
    ([key, value]) =>
      key !== '_type' &&
      key !== 'internetSpeed' &&
      value !== null &&
      value !== undefined,
  )

interface RatingsGlanceProps {
  title: string
  ratings: { [key: string]: number | undefined }
  ratingIcons: { [key: string]: ReactElement }
  labels?: Record<string, string>
  firstVisitRatings?: { [key: string]: number | undefined }
  firstVisitLabel: string
  historyHref: string
  countZero: string[]
}

/** "Ratings at a glance": a compact bar grid, with revisit changes marked */
function RatingsGlance({
  title,
  ratings,
  ratingIcons,
  labels,
  firstVisitRatings,
  firstVisitLabel,
  historyHref,
  countZero,
}: RatingsGlanceProps) {
  const [showFirst, setShowFirst] = useState(false)

  // Scores (0 to 5) a revisit changed; N/A amenities are left out
  const changes = new Map<string, number>()
  if (firstVisitRatings) {
    for (const [key, now] of ratingRows(ratings)) {
      const before = firstVisitRatings[key]
      if (typeof before !== 'number' || typeof now !== 'number') continue
      if (roundScore(before / 2) === roundScore(now / 2)) continue
      if (OPTIONAL_AMENITIES.includes(key) && (before === 0 || now === 0))
        continue
      changes.set(key, roundScore(before / 2))
    }
  }
  const hasChanges = changes.size > 0
  const shown = hasChanges && showFirst ? firstVisitRatings! : ratings
  const markChanges = hasChanges && !showFirst

  const switchButton = (label: string, active: boolean, first: boolean) => (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => setShowFirst(first)}
      className={`min-h-9 rounded-full px-3 text-sm font-bold transition-colors pastel:min-h-11 pastel:rounded-[10px] pastel:text-base ${
        active
          ? 'bg-card text-foreground shadow-sm ring-1 ring-black/5 pastel:bg-foreground pastel:text-white pastel:shadow-none pastel:ring-0'
          : 'text-muted-foreground hover:text-foreground pastel:bg-white pastel:text-foreground pastel:hover:bg-pastel-butter'
      }`}
    >
      {label}
    </button>
  )

  return (
    <section className="rounded-3xl border-[3px] border-border-bold bg-card p-6 pastel:rounded-2xl pastel:border-0 pastel:bg-background sm:p-7">
      {hasChanges ? (
        <div className="mb-6 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-title font-extrabold text-foreground">
              {title}
            </h2>
            <div
              role="group"
              aria-label="Which visit"
              className="inline-flex gap-0.5 rounded-full bg-muted p-[3px] pastel:gap-2 pastel:p-0"
            >
              {switchButton('Now', !showFirst, false)}
              {switchButton(firstVisitLabel, showFirst, true)}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {changes.size === 1
              ? '1 score changed'
              : `${changes.size} scores changed`}{' '}
            since our {firstVisitLabel.toLowerCase()}.{' '}
            <a
              href={historyHref}
              className="inline-flex items-center gap-0.5 font-bold text-foreground underline underline-offset-[3px] hover:text-primary"
            >
              What changed
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </p>
        </div>
      ) : (
        <h2 className="mb-6 text-title font-extrabold text-foreground">
          {title}
        </h2>
      )}
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {ratingRows(shown).map(([name, value]) => {
          const score = roundScore((value ?? 0) / 2)
          const unavailable = value === 0 && OPTIONAL_AMENITIES.includes(name)
          const was = markChanges ? changes.get(name) : undefined
          const changed = was !== undefined
          const low = changed ? Math.min(score, was) : score
          return (
            <div key={name}>
              <div className="flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
                <span className="flex items-center">
                  {ratingIcons[name]}
                  {labels?.[name] ?? formatRatingName(name)}
                </span>
                {unavailable ? (
                  <span className="tabular-nums">
                    {[...COUNTED_WHEN_MISSING, ...countZero].includes(name)
                      ? '0.0'
                      : 'N/A'}
                  </span>
                ) : changed ? (
                  <span className="flex shrink-0 items-center gap-2 tabular-nums">
                    <DeltaPill diff={score - was} />
                    {/* New score only; the old one is easy to work out,
                        so only screen readers hear it */}
                    <span>
                      <span className="sr-only">
                        was {was.toFixed(1)}, now{' '}
                      </span>
                      {score.toFixed(1)}
                    </span>
                  </span>
                ) : (
                  <span className="tabular-nums">{score.toFixed(1)}</span>
                )}
              </div>
              {unavailable ? (
                <span className="text-xs italic text-muted-foreground">
                  {getUnavailableText(name)}
                </span>
              ) : (
                <div className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-muted pastel:bg-white">
                  <div
                    className={`h-full ${glanceBarClass(score)}`}
                    style={{ width: `${Math.min(100, (low / 5) * 100)}%` }}
                  />
                  {/* Diff segment: striped where a score dropped, bright
                      green where it went up */}
                  {changed && (
                    <div
                      className={`h-full ${score > was ? 'bg-green-400' : ''}`}
                      style={{
                        width: `${(Math.abs(score - was) / 5) * 100}%`,
                        ...(score < was && {
                          background:
                            'repeating-linear-gradient(135deg, #F7C9C4 0 3px, #FDE7E5 3px 6px)',
                        }),
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function ReviewRating({
  ratings,
  ratingIcons,
  title,
  reviewType = 'food', // Default to food if not specified
  variant = 'full',
  labels,
  firstVisitRatings,
  firstVisitLabel = 'First visit',
  historyHref = '#visit-history',
  countZero = [],
}: ReviewRatingProps) {
  if (!ratings) {
    return null
  }
  // `internetSpeed` is the raw Mbps measurement stored alongside the
  // Internet_Speed score, not a rating, so it must not get its own row
  const ratingEntries = Object.entries(ratings).filter(
    ([key, value]) =>
      key !== '_type' &&
      key !== 'internetSpeed' &&
      value !== null &&
      value !== undefined,
  )
  if (ratingEntries.length === 0) {
    return null
  }

  // Hotel weights, or the food weights matching the rating's field names
  // (dine-in, takeout and quick bite each use their own)
  const weights =
    reviewType === 'hotel' ? HOTEL_WEIGHTS : foodWeightsForRating(ratings)

  const {
    numericalRating: overallRating,
    displayRating,
    textRating: textScore,
  } = calculateRating(ratings, weights, undefined, { countZero })

  const ratingClasses = getRatingClasses(textScore)

  const activeCategoryCount = ratingEntries.filter(([name, value]) => {
    if (
      ['Pool', 'Internet_Speed'].includes(name) &&
      value === 0 &&
      !countZero.includes(name)
    )
      return false
    return true
  }).length

  if (variant === 'glance') {
    return (
      <RatingsGlance
        title={title}
        ratings={ratings}
        ratingIcons={ratingIcons}
        labels={labels}
        firstVisitRatings={firstVisitRatings}
        firstVisitLabel={firstVisitLabel}
        historyHref={historyHref}
        countZero={countZero}
      />
    )
  }

  return (
    <section className="bg-secondary-soft-background rounded-2xl p-6 sm:p-8 my-8">
      <div className="grid grid-cols-1 md:grid-cols-12 md:gap-x-12">
        <div className="md:col-span-4 flex flex-col items-center text-center border-b-2 md:border-b-0 md:border-r-2 border-border pb-6 md:pb-0 md:pr-8 mb-6 md:mb-0">
          {/* Title */}
          <h2 className="text-title font-bold text-foreground mb-6">{title}</h2>

          {/* Score, centered, fills remaining space */}
          <div className="flex flex-col items-center gap-2 flex-1 justify-center">
            <div className="flex items-baseline gap-1">
              <span className="text-display font-bold text-secondary leading-none">
                {displayRating}
              </span>
              <span className="text-title font-normal text-muted-foreground">
                / 5.0
              </span>
            </div>
            <p className={`text-title font-bold ${ratingClasses.text}`}>
              {textScore}
            </p>
          </div>

          {/* Bottom anchor */}
          <div className="w-full mt-6">
            <div
              className={`h-1 w-full rounded-full mb-1.5 ${ratingClasses.bg}`}
            />
            <p className="text-xs text-muted-foreground mt-5">
              Weighted across {activeCategoryCount}{' '}
              {activeCategoryCount === 1 ? 'category' : 'categories'}
            </p>
          </div>
        </div>
        <div className="md:col-span-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {ratingEntries.map(([name, value]) => (
              <div key={name}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-foreground flex items-center">
                    {ratingIcons[name]}
                    {labels?.[name] ?? formatRatingName(name)}
                  </span>
                </div>
                <div className="flex items-center">
                  {value === 0 &&
                  ['Pool', 'Gym', 'Internet_Speed'].includes(name) ? (
                    <span className="text-sm text-muted-foreground italic">
                      {getUnavailableText(name)}
                    </span>
                  ) : (
                    <ProgressRating
                      progress={(value ?? 0) / 2}
                      color="secondary"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
