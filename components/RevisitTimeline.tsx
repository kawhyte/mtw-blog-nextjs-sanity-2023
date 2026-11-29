import { PortableText } from '@portabletext/react'
import { format, parseISO } from 'date-fns'
import { ArrowRight, CalendarCheck, ChevronDown, History } from 'lucide-react'
import { useId, useState } from 'react'

import { Separator } from '@/components/ui/separator'

import DeltaPill, { roundScore } from './review/DeltaPill'

interface TimelineDelta {
  label: string
  before: number
  after: number
  diff: number
}

interface TimelineEntry {
  visitDate: string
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
function DeltaRow({ delta }: { delta: TimelineDelta }) {
  const before = roundScore(delta.before / 2)
  const after = roundScore(delta.after / 2)
  const diff = roundScore(after - before)
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-32 truncate font-medium text-foreground">
        {delta.label}
      </span>
      <span className="flex items-center gap-1.5 tabular-nums text-muted-foreground">
        <span className="sr-only">was </span>
        {before.toFixed(1)}
        <ArrowRight className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
        <span className="sr-only">now </span>
        <span className="font-semibold text-foreground">
          {after.toFixed(1)}
        </span>
      </span>
      <DeltaPill diff={diff} />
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
        className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
        style={{ backgroundColor: color }}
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
          {latest ? (
            <span className="rounded-sm bg-foreground px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-background">
              Latest revisit
            </span>
          ) : (
            <span className="rounded-sm bg-muted px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Revisit
            </span>
          )}
        </div>

        {/* Notes */}
        {entry.notes && entry.notes.length > 0 && (
          <div className="prose-sm max-w-none space-y-3">
            <PortableText
              value={entry.notes}
              components={portableTextComponents}
            />
          </div>
        )}

        {/* Deltas */}
        {visibleDeltas.length > 0 && (
          <div className="mt-2 space-y-1.5 rounded-md border border-border bg-muted/30 px-3 py-2">
            {visibleDeltas.map((delta, j) => (
              <DeltaRow key={j} delta={delta} />
            ))}
          </div>
        )}

        {/* Current rating after this revisit */}
        <RatingPill
          displayRating={entry.displayRating}
          textRating={entry.textRating}
          color={entry.color}
        />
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
      aria-label="Visit History"
      className="scroll-mt-24 space-y-6"
    >
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-title font-bold tracking-tight">Visit History</h2>
      </div>
      {earlier.length > 0 && (
        <p className="-mt-4 text-sm text-muted-foreground">
          {visitCount} visits since {formatVisitDate(originalDate)}
        </p>
      )}

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[7px] top-3 bottom-3 w-px bg-border" />

        <ol className="space-y-6">
          {/* Newest revisit always shows in full */}
          <RevisitEntry entry={latestEntry} latest={earlier.length > 0} />

          {/* Older revisits fold away so the section stays short */}
          {earlier.length > 0 && (
            <li className="relative pl-[30px]">
              <button
                type="button"
                aria-expanded={showEarlier}
                aria-controls={earlierId}
                onClick={() => setShowEarlier((v) => !v)}
                className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full bg-muted px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="truncate">
                  {showEarlier
                    ? 'Hide earlier visits'
                    : `Show ${earlier.length} earlier ${
                        earlier.length === 1 ? 'visit' : 'visits'
                      }`}
                  {!showEarlier && (
                    <span className="hidden font-medium text-muted-foreground sm:inline">
                      {' '}
                      · {earlierMonths}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    showEarlier ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </li>
          )}
          {earlier.length > 0 && (
            <li id={earlierId} hidden={!showEarlier}>
              <ol className="space-y-6">
                {earlier.map((entry, i) => (
                  <RevisitEntry key={i} entry={entry} />
                ))}
              </ol>
            </li>
          )}

          <Separator className="ml-6" />

          {/* Original visit, always at bottom */}
          <li className="relative flex gap-4">
            <div className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-muted-foreground bg-muted" />

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                  {formatVisitDate(originalDate)}
                </div>
                <span className="rounded-sm bg-accent px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
                  Original Visit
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
