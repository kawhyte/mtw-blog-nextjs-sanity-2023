import { HOVER_ZOOM } from 'components/PreviewImage'
import { format, parseISO } from 'date-fns'
import { revisitAnchor } from 'lib/revisitSummary'
import { revisitPhotoKey } from 'lib/visitPhotoGroups'
import { ArrowUp, Images, ThumbsDown, ThumbsUp } from 'lucide-react'

import { getCategoryLabel } from '@/components/ImageGallery'
import PostBody from '@/components/PostBody'
import { InfoBox } from '@/components/ProConList'
import SanityImage from '@/components/SanityImage'
import VideoPlayer from '@/components/Youtube'

import ScoreChangePill from './ScoreChangePill'
import ThenNowSlider, { type ThenNowPair } from './ThenNowSlider'

interface StoryEntry {
  visitDate: string
  summary?: string
  headline?: string
  highlights?: string[]
  notes?: any[]
  photos?: any[]
  displayRating: string
}

/** Optional extras a revisit can carry, e.g. a stay in a different room */
export interface RevisitDetails {
  room?: string
  internetSpeed?: number
  positives?: string[]
  negatives?: string[]
  youtube?: string
}

interface RevisitStoriesProps {
  /** Revisits newest first, as the timeline gets them */
  entries: StoryEntry[]
  originalDisplayRating: string
  /** Original visit date, labels the earlier side of Then & now pairs */
  originalDate?: string
  /** Opens "Show all photos" on one visit's photos */
  onOpenPhotos?: (visitKey: string) => void
  /** Extras per revisit, keyed by visitDate */
  details?: Record<string, RevisitDetails>
  /** First visit's measured Wi-Fi, for the "Wi-Fi 30 to 110 Mbps" chip */
  originalInternetSpeed?: number
}

/** Split the write-up after its first section, so photos sit near the top */
function splitNotes(notes: any[]): [any[], any[]] {
  const isHeading = (b: any) =>
    b?._type === 'block' && ['h2', 'h3', 'h4'].includes(b.style)
  const firstHeading = notes.findIndex(isHeading)
  const next = notes.findIndex((b, i) => i > firstHeading && isHeading(b))
  if (next > 0) return [notes.slice(0, next), notes.slice(next)]
  return [notes.slice(0, 1), notes.slice(1)]
}

function VisitPhotos({
  photos,
  month,
  onOpen,
}: {
  photos: any[]
  month: string
  onOpen?: () => void
}) {
  const shown = photos.slice(0, 3)
  const tile = (photo: any, i: number, className: string, sizes: string) => (
    <button
      key={photo._key || i}
      type="button"
      onClick={onOpen}
      aria-label={`Open ${month} photos${photo.alt ? `: ${photo.alt}` : ''}`}
      className={`group relative overflow-hidden rounded-xl bg-muted ${className}`}
    >
      <SanityImage
        image={photo}
        width={900}
        sizes={sizes}
        className={`h-full w-full object-cover ${HOVER_ZOOM}`}
        alt=""
        loading="lazy"
      />
    </button>
  )
  return (
    <div className="my-6">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="text-base font-extrabold text-foreground">
          Photos from this visit
        </h3>
        <span className="text-sm font-medium text-muted-foreground">
          {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
        </span>
      </div>
      {/* Phones: swipe through. Larger screens: one big photo, two small */}
      <div className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 pb-1 scrollbar-hide sm:hidden">
        {photos.map((p, i) =>
          tile(p, i, 'h-44 w-60 shrink-0 snap-start', '240px'),
        )}
      </div>
      <div
        className={`hidden gap-2 sm:grid ${
          shown.length === 1
            ? 'grid-cols-1'
            : shown.length === 2
              ? 'grid-cols-2'
              : 'grid-cols-[2fr_1fr] grid-rows-2'
        }`}
      >
        {shown.map((p, i) =>
          tile(
            p,
            i,
            shown.length === 3 && i === 0
              ? 'row-span-2 h-[296px]'
              : shown.length === 3
                ? 'h-[144px]'
                : 'h-64',
            i === 0 ? '(max-width: 1024px) 66vw, 560px' : '280px',
          ),
        )}
      </div>
      {onOpen && (
        <button
          type="button"
          onClick={onOpen}
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-muted px-4 text-sm font-bold text-foreground transition-colors hover:bg-border pastel:rounded-[10px] pastel:bg-white pastel:hover:bg-pastel-butter"
        >
          <Images className="h-4 w-4" aria-hidden="true" />
          See all {photos.length} {month} photos
        </button>
      )}
    </div>
  )
}

/**
 * The full write-up for each revisit, lower on the page. Visit History near
 * the top shows only the short summary and links down here. Revisits with no
 * summary keep their notes in Visit History, so they are left out.
 */
export default function RevisitStories({
  entries,
  originalDisplayRating,
  originalDate,
  onOpenPhotos,
  details = {},
  originalInternetSpeed,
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
        const extra = details[entry.visitDate] ?? {}
        const month = format(parseISO(entry.visitDate), 'MMM yyyy')
        // Chips for what this visit's extras say, before the written facts
        const autoFacts = [
          extra.room && `Different room: ${extra.room}`,
          extra.internetSpeed != null &&
            (originalInternetSpeed
              ? `Wi-Fi ${originalInternetSpeed} to ${extra.internetSpeed} Mbps`
              : `Wi-Fi ${extra.internetSpeed} Mbps`),
        ].filter(Boolean) as string[]
        const lists = (extra.positives?.length || extra.negatives?.length) && (
          <div className="my-6 grid grid-cols-1 gap-4 @xl:grid-cols-2">
            {!!extra.positives?.length && (
              <InfoBox
                title="What we loved"
                icon={<ThumbsUp />}
                color="success"
                items={extra.positives}
              />
            )}
            {!!extra.negatives?.length && (
              <InfoBox
                title="What we didn't like"
                icon={<ThumbsDown />}
                color="destructive"
                items={extra.negatives}
              />
            )}
          </div>
        )
        const video = extra.youtube && (
          <div className="my-6">
            <VideoPlayer
              url={extra.youtube}
              videoName={`${month} revisit video`}
              documentDate={entry.visitDate}
            />
          </div>
        )
        return (
          <section
            key={entry.visitDate}
            id={revisitAnchor(entry.visitDate)}
            aria-labelledby={`${revisitAnchor(entry.visitDate)}-title`}
            className="@container scroll-mt-24 rounded-2xl border border-border bg-card p-5 sm:p-7 pastel:border-0 pastel:bg-background"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted-foreground pastel:text-base pastel:font-normal pastel:normal-case pastel:tracking-normal">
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
              className="mt-1 font-epilogue pastel:font-heading-family text-2xl font-extrabold sm:text-[26px] leading-tight tracking-tight text-foreground"
            >
              Our {format(parseISO(entry.visitDate), 'MMM yyyy')} revisit
              {entry.headline ? `: ${entry.headline}` : ''}
            </h2>
            {/* Quick facts first, then the overall score change */}
            <ul className="mt-3 flex flex-wrap items-center gap-2">
              {[...autoFacts, ...(entry.highlights ?? []).filter(Boolean)].map(
                (fact) => (
                  <li
                    key={fact}
                    className="inline-flex min-h-[32px] items-center rounded-full bg-muted px-3 text-sm font-semibold text-foreground pastel:rounded-lg pastel:bg-white"
                  >
                    {fact}
                  </li>
                ),
              )}
              <li>
                <ScoreChangePill from={before} to={entry.displayRating} />
              </li>
            </ul>
            {(() => {
              const photos = (entry.photos ?? []).filter((p) => p?.asset)
              const open = onOpenPhotos
                ? () => onOpenPhotos(revisitPhotoKey(entry.visitDate))
                : undefined
              if (!photos.length)
                return (
                  <div className="mt-4">
                    <PostBody content={entry.notes} flush />
                    {lists}
                    {video}
                  </div>
                )
              const [first, rest] = splitNotes(entry.notes ?? [])
              // Photos with a "Compare with" pick become Then & now pairs
              const pairs: ThenNowPair[] = photos
                .filter((p) => p.compareWith?.asset)
                .map((p, i) => ({
                  key: p._key || String(i),
                  // "Additional Photos" says nothing about the spot
                  label:
                    p.category && p.category !== 'other'
                      ? getCategoryLabel(p.category)
                      : `Spot ${i + 1}`,
                  caption: p.caption,
                  before: p.compareWith,
                  after: p,
                }))
              // Two pairs in the same room become "Bathroom" and "Bathroom 2"
              const seen: Record<string, number> = {}
              pairs.forEach((pair) => {
                seen[pair.label] = (seen[pair.label] ?? 0) + 1
                if (seen[pair.label] > 1)
                  pair.label = `${pair.label} ${seen[pair.label]}`
              })
              return (
                <div className="mt-4">
                  <PostBody content={first} flush />
                  {lists}
                  <VisitPhotos photos={photos} month={month} onOpen={open} />
                  {pairs.length > 0 && (
                    <ThenNowSlider
                      pairs={pairs}
                      beforeLabel={
                        originalDate
                          ? format(parseISO(originalDate), 'MMM yyyy')
                          : 'Before'
                      }
                      afterLabel={month}
                    />
                  )}
                  {rest.length > 0 && <PostBody content={rest} flush />}
                  {video}
                </div>
              )
            })()}
          </section>
        )
      })}
    </div>
  )
}
