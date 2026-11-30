import * as Dialog from '@radix-ui/react-dialog'
import {
  guideLine,
  HOTEL_SCORING_GUIDE_PATH,
  HOTEL_TIER_GUIDE,
  HOTEL_TIER_LABELS,
  HOTEL_TIERS,
  type HotelTier,
} from 'lib/hotelTierGuide'
import { ChevronRight, Info, X } from 'lucide-react'
import Link from 'next/link'

interface TierScoreNoteProps {
  tier: HotelTier
  /** The overall score, e.g. "4.2" and "Great", for the explainer's first line */
  score?: { displayRating: string; textRating: string }
}

/**
 * "Scored as a Luxury hotel" under the review title. Tapping it explains that
 * hotels are judged against their own tier and shows what a 10 looks like.
 * A bottom sheet on phones, a centred dialog on larger screens.
 */
export default function TierScoreNote({ tier, score }: TierScoreNoteProps) {
  const label = HOTEL_TIER_LABELS[tier]
  const others = HOTEL_TIERS.filter((t) => t !== tier)
    .map((t) => HOTEL_TIER_LABELS[t])
    .join(' and ')

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="inline-flex min-h-[32px] items-center gap-1.5 self-start rounded-full bg-muted py-1 pl-3 pr-1 text-sm font-semibold text-foreground transition-colors hover:bg-border"
        >
          Scored as a {label} hotel
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-card">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-gray-900/45 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col gap-3 overflow-y-auto rounded-t-3xl bg-card p-5 shadow-2xl focus:outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(640px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:p-6">
          <div
            aria-hidden="true"
            className="mx-auto -mt-1 mb-1 h-1 w-10 shrink-0 rounded-full bg-border sm:hidden"
          />
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="font-heading-family text-xl font-extrabold text-foreground">
              How we score {label} hotels
            </Dialog.Title>
            <Dialog.Close
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-border"
              aria-label="Close"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="text-[15px] leading-relaxed text-foreground/80">
            We compare {label} hotels with other {label} hotels.
            {score && (
              <>
                {' '}
                A {score.displayRating} here means{' '}
                {score.textRating.toLowerCase()} <i>for a {label} stay</i>, so
                it is not a head-to-head with {others} hotels.
              </>
            )}{' '}
            What a 10 looks like:
          </Dialog.Description>
          <ul>
            {HOTEL_TIER_GUIDE.map((entry) => {
              const line = guideLine(entry, tier)
              return (
                <li
                  key={entry.key}
                  className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 border-t border-border py-2 sm:grid-cols-[136px_minmax(0,1fr)]"
                >
                  <span className="text-sm font-bold text-foreground">
                    {entry.label}
                    <span className="block text-xs font-medium text-muted-foreground">
                      {entry.weight}% of score
                    </span>
                  </span>
                  <span className="text-sm leading-relaxed text-foreground/80">
                    {line.ten}
                    {line.same && (
                      <span className="text-muted-foreground">
                        {' '}
                        (same for every tier)
                      </span>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
          <Link
            href={HOTEL_SCORING_GUIDE_PATH}
            className="inline-flex min-h-[44px] items-center gap-1 self-start text-sm font-bold text-primary hover:underline"
          >
            See the full guide for all tiers
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
