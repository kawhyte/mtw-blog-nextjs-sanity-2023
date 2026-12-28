import { PortableText } from '@portabletext/react'
import { format, parseISO } from 'date-fns'
import { revisitAnchor } from 'lib/revisitSummary'
import { ArrowDown, CalendarCheck, ChevronDown, History } from 'lucide-react'
import { useId, useState } from 'react'

import { pastelScoreClass } from '@/components/ui/score-chip'

import DeltaPill, { roundScore } from './review/DeltaPill'

interface TimelineDelta {
  label: string
  before: number
  after: number
  diff: number
}

interface TimelineEntry {
  visitDate: string
  summary?: string
  notes?: any[]
  displayRating: string
  textRating: string
  color: string
  deltas: TimelineDelta[]
}

interface RevisitTimelineProps {
  originalDate: string
  originalDisplayRating: string
  originalTextRating: string
  originalColor: string
  entries: TimelineEntry[]
}

function formatVisitDate(dateString: string): string {
  return format(parseISO(dateString), 'MMM yyyy')
}

const portableTextComponents = {
  block: {
    normal: ({ children }: any) => (
      <p className="text-sm leading-relaxed text-muted-foreground">
        {children}
      </p>
    ),
  },
  marks: {
    strong: ({ children }: any) => (
      <strong className="font-semibold text-foreground">{children}</strong>
    ),
    em: ({ children }: any) => <em className="italic">{children}</em>,
  },
}

// Scores are stored 0 to 10; the site shows them 0 to 5 everywhere else
function DeltaCell({ delta }: { delta: TimelineDelta }) {
  const before = roundScore(delta.before / 2)
  const after = roundScore(delta.after / 2)
  const diff = roundScore(after - before)
  return (
    <div className="min-w-0">
      <div className="truncate text-xs font-semibold text-muted-foreground">
        {delta.label}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[15px] tabular-nums text-muted-foreground">
        {/* New score and the change; the old score is easy to work out,
            so only screen readers hear it */}
        <span className="sr-only">was {before.toFixed(1)}, now </span>
        <span className="font-extrabold text-foreground">
          {after.toFixed(1)}
        </span>
        <DeltaPill diff={diff} />
      </div>
    </div>
  )
}

function RatingPill({
  displayRating,
  textRating,
  color,
}: {
  displayRating: string
  textRating: string
  color: string
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-bold pastel:rounded-md pastel:text-sm ${pastelScoreClass(displayRating)}`}
        style={{
          backgroundColor: color,
          // Only the red "Horrible" colour is dark enough for white text
          color: color.toUpperCase() === '#EF4444' ? '#FFFFFF' : '#111827',
        }}
      >
        {displayRating} / 5
      </span>
      <span className="text-xs font-medium text-muted-foreground">
        {textRating}
      </span>
    </div>
  )
}

function RevisitEntry({
  entry,
  latest = false,
}: {
  entry: TimelineEntry
  latest?: boolean
}) {
  // Skip changes too small to show on the 0 to 5 scale (8 to 7.9 is 4.0 both ways)
  const visibleDeltas = entry.deltas.filter(
    (d) => roundScore(d.before / 2) !== roundScore(d.after / 2),
  )
  return (
    <li className="relative flex gap-4">
      {/* Dot */}
      <div className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-foreground bg-background" />

      <div className="flex-1 space-y-2 pb-2">
        {/* Header row */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
            {formatVisitDate(entry.visitDate)}
          </div>
          <span className="rounded bg-stone-200/70 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-600 pastel:bg-background pastel:text-xs pastel:normal-case pastel:tracking-normal pastel:text-foreground">
            {latest ? 'Latest revisit' : 'Revisit'}
          </span>
        </div>

        {/* A short summary when there is one; the full story lives lower
            on the page. Older revisits without a summary show their notes. */}
        {entry.summary ? (
          <p className="text-[15px] leading-relaxed text-foreground">
            {entry.summary}
          </p>
        ) : entry.notes && entry.notes.length > 0 ? (
          <div className="prose-sm max-w-none space-y-3">
            <PortableText
              value={entry.notes}
              components={portableTextComponents}
            />
          </div>
        ) : null}

        {/* Changed scores, a few per row */}
        {visibleDeltas.length > 0 && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-3.5 rounded-xl border border-stone-200 bg-stone-50 pastel:border-0 pastel:bg-background px-4 py-3.5 min-[360px]:grid-cols-2 sm:grid-cols-3">
            {visibleDeltas.map((delta, j) => (
              <DeltaCell key={j} delta={delta} />
            ))}
          </div>
        )}

        {/* Current rating after this revisit */}
        <RatingPill
          displayRating={entry.displayRating}
          textRating={entry.textRating}
          color={entry.color}
        />

        {entry.summary && entry.notes && entry.notes.length > 0 && (
          <a
            href={`#${revisitAnchor(entry.visitDate)}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-primary hover:underline pastel:text-base pastel:text-foreground pastel:underline pastel:decoration-primary pastel:decoration-2 pastel:underline-offset-[5px] pastel:hover:text-primary"
          >
            Read the full revisit
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 pastel:hidden">
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        )}
      </div>
    </li>
  )
}

export default function RevisitTimeline({
  originalDate,
  originalDisplayRating,
  originalTextRating,
  originalColor,
  entries,
}: RevisitTimelineProps) {
  const [showEarlier, setShowEarlier] = useState(false)
  const earlierId = useId()
  if (!entries.length) return null

  // Entries arrive newest first
  const [latestEntry, ...earlier] = entries
  const earlierMonths = earlier
    .map((e) => formatVisitDate(e.visitDate))
    .reverse()
    .join(' · ')
  const visitCount = entries.length + 1

  return (
    <section
      id="visit-history"
      aria-label="Visit history"
      className="scroll-mt-24 space-y-6"
    >
      <div>
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-title font-bold tracking-tight">Visit history</h2>
        </div>
        {earlier.length > 0 && (
          <p className="mt-1 text-sm text-muted-foreground">
            {visitCount} visits since {formatVisitDate(originalDate)}
          </p>
        )}
      </div>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[7px] top-3 bottom-3 w-px bg-border" />

        <ol className="space-y-6">
          {/* Newest revisit always shows in full */}
          <RevisitEntry entry={latestEntry} latest={earlier.length > 0} />

          {/* Older revisits open in place; the button follows them */}
          {earlier.length > 0 && (
            <li id={earlierId} hidden={!showEarlier}>
              <ol className="space-y-6">
                {earlier.map((entry, i) => (
                  <RevisitEntry key={i} entry={entry} />
                ))}
              </ol>
            </li>
          )}
          {earlier.length > 0 && (
            <li className="relative flex gap-4">
              {/* Three dots on the rail stand in for the folded visits */}
              <div
                className="flex w-3.5 shrink-0 flex-col items-center gap-[3px] pt-2.5"
                aria-hidden="true"
              >
                <span className="h-1 w-1 rounded-full bg-muted-foreground" />
                <span className="h-1 w-1 rounded-full bg-muted-foreground" />
                <span className="h-1 w-1 rounded-full bg-muted-foreground" />
              </div>
              <button
                type="button"
                aria-expanded={showEarlier}
                aria-controls={earlierId}
                onClick={() => setShowEarlier((v) => !v)}
                className="inline-flex min-h-[44px] min-w-0 max-w-full items-center gap-2.5 rounded-full bg-stone-100 pastel:rounded-[10px] pastel:bg-background pastel:hover:bg-pastel-butter pl-4 pr-2 text-sm font-bold text-foreground transition-colors hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="truncate">
                  {showEarlier
                    ? 'Hide earlier visits'
                    : `Show ${earlier.length} earlier ${
                        earlier.length === 1 ? 'visit' : 'visits'
                      }`}
                </span>
                {!showEarlier && (
                  <span className="hidden truncate font-medium text-muted-foreground sm:inline">
                    {earlierMonths}
                  </span>
                )}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white">
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showEarlier ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </li>
          )}

          <li
            aria-hidden="true"
            className="ml-[30px] h-px bg-stone-200 pastel:bg-border"
          />

          {/* Original visit, always at bottom */}
          <li className="relative flex gap-4">
            <div className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-muted-foreground bg-muted" />

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                  {formatVisitDate(originalDate)}
                </div>
                <span className="rounded bg-pink-100 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-pink-800 pastel:bg-pastel-butter pastel:text-xs pastel:normal-case pastel:tracking-normal pastel:text-pastel-ink">
                  Original visit
                </span>
              </div>

              <RatingPill
                displayRating={originalDisplayRating}
                textRating={originalTextRating}
                color={originalColor}
              />
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}
