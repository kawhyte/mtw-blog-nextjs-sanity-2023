import { pastelLink } from 'components/ui/pastel-styles'
import { History } from 'lucide-react'

import ScoreChangePill from './ScoreChangePill'

/**
 * On a revisited review, the verdict, likes, tech and amenities still come
 * from the first visit while the score at the top is the latest one. These
 * two pieces say so: a note where those sections start, and a date chip for
 * each section heading.
 */

/** Small "Apr 2021 stay" chip for a section heading */
export function VisitDateChip({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold normal-case tracking-normal text-muted-foreground pastel:rounded-lg pastel:text-sm">
      <History className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  )
}

interface FirstStayNoteProps {
  /** Month of the first visit, e.g. "Apr 2021" */
  month: string
  /** Month of the latest revisit, e.g. "Nov 2026" */
  revisitMonth: string
  /** Where the revisit write-up (or Visit History) is */
  revisitHref: string
  /** Overall score on the first stay and now, e.g. "3.8" and "4.0" */
  score?: { first: string; now: string }
}

export function FirstStayNote({
  month,
  revisitMonth,
  revisitHref,
  score,
}: FirstStayNoteProps) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-background p-4 sm:px-5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-foreground">
        <History className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-lg font-bold text-foreground">
            From our first stay, {month}
          </p>
          {score && <ScoreChangePill from={score.first} to={score.now} />}
        </div>
        <p className="text-base leading-relaxed">
          The verdict, likes, tech and amenities below are from that visit.
          Prices, Wi-Fi and amenities may have changed since.
        </p>
        <a
          href={revisitHref}
          className={`inline-flex min-h-11 items-center self-start font-bold ${pastelLink}`}
        >
          See our {revisitMonth} revisit
        </a>
      </div>
    </div>
  )
}
