import { format, parseISO } from 'date-fns'
import { revisitAnchor } from 'lib/revisitSummary'
import { ArrowRight, ArrowUp } from 'lucide-react'

import PostBody from '@/components/PostBody'

import DeltaPill from './DeltaPill'

interface StoryEntry {
  visitDate: string
  summary?: string
  headline?: string
  highlights?: string[]
  notes?: any[]
  displayRating: string
}

interface RevisitStoriesProps {
  /** Revisits newest first, as the timeline gets them */
  entries: StoryEntry[]
  originalDisplayRating: string
}

/**
 * The full write-up for each revisit, lower on the page. Visit History near
 * the top shows only the short summary and links down here. Revisits with no
 * summary keep their notes in Visit History, so they are left out.
 */
export default function RevisitStories({
  entries,
  originalDisplayRating,
}: RevisitStoriesProps) {
  const stories = entries
    .map((entry, i) => ({
      entry,
      // The score before this revisit is the next older entry's, or the original
      before: entries[i + 1]?.displayRating ?? originalDisplayRating,
    }))
    .filter(({ entry }) => entry.summary && entry.notes?.length)

  if (!stories.length) return null

  return (
    <div className="space-y-10">
      {stories.map(({ entry, before }) => {
        const diff =
          Math.round(
            (parseFloat(entry.displayRating) - parseFloat(before)) * 10,
          ) / 10
        return (
          <section
            key={entry.visitDate}
            id={revisitAnchor(entry.visitDate)}
            aria-labelledby={`${revisitAnchor(entry.visitDate)}-title`}
            className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
                Revisit
              </span>
              <a
                href="#visit-history"
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Visit History
              </a>
            </div>
            <h2
              id={`${revisitAnchor(entry.visitDate)}-title`}
              className="mt-1 font-epilogue text-2xl font-extrabold sm:text-[26px] leading-tight tracking-tight text-foreground"
            >
              Our {format(parseISO(entry.visitDate), 'MMM yyyy')} revisit
              {entry.headline ? `: ${entry.headline}` : ''}
            </h2>
            {/* Quick facts first, then the overall score change */}
            <ul className="mt-3 flex flex-wrap items-center gap-2">
              {(entry.highlights ?? []).filter(Boolean).map((fact) => (
                <li
                  key={fact}
                  className="inline-flex min-h-[32px] items-center rounded-full bg-muted px-3 text-sm font-semibold text-foreground"
                >
                  {fact}
                </li>
              ))}
              <li className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-muted py-1 pl-3 pr-1.5 text-sm font-semibold tabular-nums text-foreground">
              <span className="sr-only">Overall score went from </span>
              {before}
              <ArrowRight className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
              <span className="sr-only"> to </span>
              {entry.displayRating}
              <span className="text-muted-foreground"> / 5</span>
              {diff !== 0 && <DeltaPill diff={diff} />}
              </li>
            </ul>
            <div className="mt-4">
              <PostBody content={entry.notes} flush />
            </div>
          </section>
        )
      })}
    </div>
  )
}
