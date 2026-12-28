import { pastelScoreClass } from 'components/ui/score-chip'
import { scoreCircleClass, scoreTextClass } from 'components/ui/score-circle'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import DeltaPill from './DeltaPill'
import { ReviewActionButtons } from './ReviewActions'

export interface ReviewChip {
  label: string
  tone?: 'dark' | 'indigo' | 'muted' | 'success' | 'amber' | 'pink'
}

interface ReviewSummaryPanelProps {
  title: string
  /** Place name without "Review", used for Directions/Share */
  placeName: string
  location?: string
  score?: { displayRating: string; textRating: string }
  chips: ReviewChip[]
  /** Line under the title, e.g. "Now called Kia Center" */
  subtitle?: ReactNode
  /** Extra line under the chips, e.g. "Best for: Families · Couples" */
  footnote?: ReactNode
  arenasInCity: { name: string; slug: string }[]
  cityGuideHref?: string
  /** Extra box at the bottom, e.g. the arena page's "Game day in …" */
  children?: ReactNode
  /**
   * Set when we went back: latest revisit month ("Oct 2026"), the overall
   * score change since the first visit (0 to 5 scale) and the Visit History link
   */
  revisit?: { month: string; diff: number; href: string }
}

const CHIP_TONES: Record<NonNullable<ReviewChip['tone']>, string> = {
  dark: 'bg-foreground text-background pastel:text-white',
  indigo:
    'border border-border bg-stone-100 text-foreground pastel:bg-background pastel:xl:bg-white',
  muted:
    'border border-border bg-card text-foreground pastel:bg-background pastel:xl:bg-white',
  success:
    'border border-green-200 bg-green-50 text-success pastel:bg-pastel-green pastel:text-pastel-ink',
  amber:
    'border border-amber-200 bg-amber-50 text-amber-900 pastel:bg-pastel-butter pastel:text-pastel-ink',
  pink: 'border border-pink-200 bg-pink-50 text-pink-700 pastel:bg-pastel-peach pastel:text-pastel-ink',
}

/**
 * Review summary in the style of The Infatuation: score, name, key facts and
 * actions. Sits in a sticky side column on large screens and under the
 * photos on phones (where the actions move to a pinned bottom bar).
 */
export default function ReviewSummaryPanel({
  title,
  placeName,
  location,
  score,
  chips,
  subtitle,
  footnote,
  arenasInCity,
  cityGuideHref,
  children,
  revisit,
}: ReviewSummaryPanelProps) {
  const scoreDiff = revisit && Math.round(revisit.diff * 10) / 10
  return (
    <div className="flex flex-col gap-6 xl:rounded-3xl xl:border-[3px] xl:border-border-bold xl:bg-card xl:p-6 xl:shadow-brutalist pastel:xl:rounded-2xl pastel:xl:border-0 pastel:xl:bg-background pastel:xl:shadow-none">
      {/* One title, placed by the grid: beside the score on phones, below
          it (full width) on large screens */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 xl:gap-y-4">
        {score && (
          <div className="relative row-span-2 shrink-0 xl:row-span-1">
            <div
              // pt-[0.2em]: Epilogue's digits sit ~0.1em above the line box's
              // centre, so nudge them down to look optically centred
              className={`font-heading-family flex h-16 w-16 items-center justify-center rounded-full pt-[0.2em] text-section font-extrabold tracking-tight xl:h-[5.5rem] xl:w-[5.5rem] xl:text-page pastel:rounded-2xl pastel:pt-0 pastel:font-bold ${scoreCircleClass(score.textRating)} ${pastelScoreClass(score.displayRating)}`}
              role="img"
              aria-label={`Rated ${score.displayRating} out of 5, ${score.textRating}${
                scoreDiff
                  ? `, ${scoreDiff > 0 ? 'up' : 'down'} ${Math.abs(scoreDiff).toFixed(1)} since our first visit`
                  : ''
              }`}
            >
              {score.displayRating}
            </div>
            {!!scoreDiff && (
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -right-1.5 rounded-full border-[3px] border-card leading-none xl:border-card"
              >
                <DeltaPill diff={scoreDiff} />
              </span>
            )}
          </div>
        )}
        <h1
          className={`text-title font-extrabold leading-tight sm:text-section xl:col-span-2 xl:row-start-2 ${score ? 'col-start-2' : 'col-span-2'}`}
        >
          {title}
        </h1>
        <div className="col-start-2 text-sm text-muted-foreground xl:row-start-1 xl:text-base">
          {score && (
            <span
              className={`font-heading-family font-extrabold ${scoreTextClass(score.textRating)} pastel:text-foreground xl:block xl:text-title`}
            >
              {score.textRating}
            </span>
          )}
          {location && (
            <span>
              <span className="xl:hidden">{score ? ' · ' : ''}</span>
              {location}
            </span>
          )}
        </div>
      </div>

      {revisit && (
        <a
          href={revisit.href}
          className="-mt-2 inline-flex items-center gap-2 self-start rounded-full bg-muted py-1 pl-3 pr-1 text-sm font-semibold text-foreground transition-colors hover:bg-border pastel:rounded-lg pastel:hover:bg-pastel-butter pastel:xl:bg-white pastel:xl:hover:bg-pastel-butter"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ring-[3px] ${
              !scoreDiff
                ? 'bg-muted-foreground ring-muted-foreground/20'
                : scoreDiff > 0
                  ? 'bg-green-700 ring-green-700/20'
                  : 'bg-red-700 ring-red-700/20'
            }`}
          />
          <span className="whitespace-nowrap">
            Revisited {revisit.month}
            {!scoreDiff && (
              <span className="font-normal text-muted-foreground">
                {' '}
                · same score
              </span>
            )}
          </span>
          {!!scoreDiff && <DeltaPill diff={scoreDiff} />}
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-card pastel:bg-transparent">
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </a>
      )}

      {subtitle && <div className="-mt-2">{subtitle}</div>}

      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li
              key={chip.label}
              className={`rounded-full px-3 py-1 text-xs font-semibold pastel:rounded-lg pastel:border-0 pastel:px-2.5 pastel:text-sm ${CHIP_TONES[chip.tone ?? 'muted']}`}
            >
              {chip.label}
            </li>
          ))}
        </ul>
      )}

      {footnote && (
        <div className="text-sm text-muted-foreground">{footnote}</div>
      )}

      <div className="hidden xl:block">
        <ReviewActionButtons placeName={placeName} location={location} />
      </div>

      {arenasInCity.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-secondary/30 bg-secondary-soft-background px-4 py-3 pastel:border-0 pastel:bg-pastel-cream pastel:p-4">
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-secondary pastel:text-lg pastel:normal-case pastel:tracking-tight pastel:text-foreground">
            Going to a game?
          </span>
          <span className="text-sm leading-relaxed text-foreground">
            {arenasInCity.length === 1
              ? `${arenasInCity[0].name} is in ${location?.split(',')[0] ?? 'town'}.`
              : `${arenasInCity
                  .map((a) => a.name)
                  .join(
                    ' and ',
                  )} are both in ${location?.split(',')[0] ?? 'town'}.`}
          </span>
          {cityGuideHref && (
            <Link
              href={cityGuideHref}
              className="flex min-h-11 items-center text-sm font-bold text-primary hover:underline pastel:text-base pastel:text-foreground pastel:underline pastel:decoration-primary pastel:decoration-2 pastel:underline-offset-[5px] pastel:hover:text-primary xl:min-h-0"
            >
              {location?.split(',')[0]} game-day guide{' '}
              <span className="pastel:hidden">→</span>
            </Link>
          )}
        </div>
      )}

      {children}
    </div>
  )
}
