import { pastelLink } from 'components/ui/pastel-styles'
import { chipColor } from 'components/ui/score-chip'
import type { RatingResult } from 'lib/calculateRating'
import {
  cruiseCost,
  cruiseLineName,
  formatSailingRange,
  LINE_TIER,
  money,
  REGION,
  SAIL_AGAIN,
  WIFI_VERDICT,
} from 'lib/cruiseFormat'
import { CRUISE_WEIGHTS } from 'lib/ratingWeights'
import type { CruiseReview } from 'lib/sanity.queries'
import { Play, Tv, Wifi } from 'lucide-react'

import { Eyebrow, Pill } from './parts'

const NAMES: Record<string, string> = { rene: 'René', kenny: 'Kenny' }

/**
 * The cruise's score, name and key facts. Sits in the left column next to the
 * photos on large screens and under the photos on phones.
 */
export default function CruiseSummaryPanel({
  review,
  overall,
}: {
  review: CruiseReview
  overall: RatingResult | null
}) {
  const line = cruiseLineName(review.cruiseLine)
  const cabin = [review.cabinType, review.cabinNumber].filter(Boolean).join(' ')
  const dates = formatSailingRange(review.sailingDate, review.nights)
  const chips = [
    review.lineTier && LINE_TIER[review.lineTier],
    review.nights && `${review.nights} nights`,
    dates,
    review.departurePort && `From ${review.departurePort.split(' (')[0]}`,
    review.region && REGION[review.region],
  ].filter(Boolean) as string[]

  const wifi = review.wifi
  const wifiBadge =
    wifi?.usage && wifi.usage !== 'none' && wifi.verdict
      ? WIFI_VERDICT[wifi.verdict]
      : null
  const sports = review.cruiseRating?.Sports_Fan
  const sailAgain = review.wouldSailAgain && SAIL_AGAIN[review.wouldSailAgain]
  const scoredCount = Object.keys(CRUISE_WEIGHTS).filter(
    (key) => typeof review.cruiseRating?.[key] === 'number',
  ).length
  const sailed = review.sailingDate
    ? new Date(review.sailingDate).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : null
  const { total, perNight } = cruiseCost(review)
  const by = review.reviewedBy?.map((n) => NAMES[n] ?? n).join(' & ')

  return (
    <div className="flex flex-col gap-4 xl:rounded-2xl xl:bg-background xl:p-6">
      {overall && (
        <div className="flex items-center gap-4">
          <div
            role="img"
            aria-label={`Rated ${overall.displayRating} out of 5, ${overall.textRating}`}
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-section font-bold tracking-tight text-pastel-ink xl:h-[5.5rem] xl:w-[5.5rem] xl:text-page ${chipColor(overall.displayRating)}`}
          >
            {overall.displayRating}
          </div>
          <div>
            <div className="text-title font-bold">{overall.textRating}</div>
            <div className="text-sm text-muted-foreground">
              Weighted across {scoredCount}{' '}
              {scoredCount === 1 ? 'category' : 'categories'}
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-section font-extrabold leading-tight">
          {review.shipName || review.title}
        </h1>
        <p className="mt-1.5 text-base text-muted-foreground">
          {[line, cabin, review.itineraryName].filter(Boolean).join(' · ')}
        </p>
      </div>

      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip, i) => (
            <li
              key={chip}
              className={`rounded-lg px-2.5 py-1 text-sm font-semibold ${i === 0 && review.lineTier ? 'bg-foreground text-white' : 'bg-background xl:bg-white text-foreground'}`}
            >
              {chip}
            </li>
          ))}
        </ul>
      )}

      {(wifiBadge || typeof sports === 'number') && (
        <div className="flex flex-wrap gap-2">
          {wifiBadge && (
            <Pill className={`min-h-9 ${wifiBadge.className}`}>
              <Wifi className="h-4 w-4" aria-hidden="true" />
              Wi-Fi: {wifiBadge.label}
            </Pill>
          )}
          {typeof sports === 'number' && (
            <Pill className="min-h-9 bg-background xl:bg-white text-foreground">
              <Tv className="h-4 w-4" aria-hidden="true" />
              Sports fans: {(sports / 2).toFixed(1)}
            </Pill>
          )}
        </div>
      )}

      {sailAgain && (
        <div className="rounded-2xl bg-pastel-cream p-4">
          <Eyebrow>Would we sail again?</Eyebrow>
          <div className="mt-0.5 text-lg font-bold">{sailAgain.label}</div>
          {review.wouldSailAgainNote && (
            <p className="mt-0.5 text-sm leading-relaxed">
              {review.wouldSailAgainNote}
            </p>
          )}
        </div>
      )}

      {total > 0 && (
        <a
          href="#cost"
          className="group block rounded-2xl bg-background xl:bg-white p-4 transition-colors hover:bg-pastel-butter xl:hover:bg-pastel-butter"
        >
          <Eyebrow>What we paid</Eyebrow>
          {perNight && (
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
              <span className="font-heading-family text-section font-extrabold leading-tight">
                {money(perNight)}
              </span>
              <span className="text-sm text-muted-foreground">
                per person, per night
              </span>
            </div>
          )}
          <div className="mt-0.5 text-sm">
            {money(total)} all in{review.guests ? ` for ${review.guests}` : ''}{' '}
            <span className={`whitespace-nowrap font-bold ${pastelLink}`}>
              See the breakdown
            </span>
          </div>
        </a>
      )}

      {review.youtube && (
        <a
          href="#cabin-tour"
          className="flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-background xl:bg-white text-base font-bold transition-colors hover:bg-pastel-butter xl:hover:bg-pastel-butter"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          Cabin tour
        </a>
      )}

      {(by || sailed) && (
        <p className="text-sm text-muted-foreground">
          {[by && `Reviewed by ${by}`, sailed && `Sailed ${sailed}`]
            .filter(Boolean)
            .join(' · ')}
        </p>
      )}
    </div>
  )
}
