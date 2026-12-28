import SanityImage from 'components/SanityImage'
import { chipColor } from 'components/ui/score-chip'
import YoutubePlayer from 'components/YoutubePlayer'
import { calculateRating } from 'lib/calculateRating'
import type { CruiseReview } from 'lib/sanity.queries'
import { parseYoutubeUrl } from 'lib/youtubeEmbed'
import { AlertTriangle, Check, ChevronDown, Lightbulb } from 'lucide-react'
import { type ReactNode, useId, useState } from 'react'

// Small building blocks shared by the cruise review sections

/** A 0 to 10 score as the site's 5-point pastel chip */
export function ScoreBadge({
  score,
  size = 'sm',
}: {
  score: number
  size?: 'sm' | 'lg'
}) {
  const { displayRating, textRating } = calculateRating({ s: score }, { s: 1 })
  const box = {
    sm: 'h-9 min-w-11 text-lg',
    lg: 'h-12 min-w-15 text-2xl',
  }[size]
  return (
    <span
      role="img"
      aria-label={`Rated ${displayRating} out of 5, ${textRating}`}
      className={`flex shrink-0 items-center justify-center rounded-[10px] px-2 font-bold leading-none tracking-tight text-pastel-ink ${box} ${chipColor(displayRating)}`}
    >
      {displayRating}
    </span>
  )
}

/**
 * The overall rating: a big chip plus its word. Only for the review's main
 * score; anything narrower is a SubScore.
 */
function OverallScore({ score }: { score: number }) {
  const { textRating } = calculateRating({ s: score }, { s: 1 })
  return (
    <div className="flex items-center gap-3">
      <ScoreBadge score={score} size="lg" />
      <div>
        <div className="text-lg font-bold">{textRating}</div>
        <div className="text-sm text-muted-foreground">Overall rating</div>
      </div>
    </div>
  )
}

/**
 * A score for one part of the trip, e.g. "Cabin score" with a thin bar and
 * "4.5". No chip and no "Excellent", so it can't pass for the overall rating.
 */
export function SubScore({ score, label }: { score: number; label: string }) {
  const { displayRating } = calculateRating({ s: score }, { s: 1 })
  return (
    <div className="flex items-center gap-2.5 text-base">
      <span className="text-muted-foreground">{label}</span>
      <span
        aria-hidden="true"
        className="h-2 w-16 overflow-hidden rounded-full bg-border"
      >
        <span
          className={`block h-full rounded-full ${chipColor(displayRating)}`}
          style={{ width: `${(Number(displayRating) / 5) * 100}%` }}
        />
      </span>
      <span className="font-bold">
        {displayRating}
        <span className="sr-only"> out of 5</span>
      </span>
    </div>
  )
}

/** One section of the review, with the heading rule and an optional score */
export function CruiseSection({
  id,
  title,
  score,
  scoreLabel,
  overall,
  children,
}: {
  id: string
  title: string
  score?: number
  scoreLabel?: string
  /** Only the verdict: the review's main score, shown as the big chip */
  overall?: number
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-32 pt-14 md:pt-24">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-section font-extrabold">{title}</h2>
        {typeof score === 'number' && scoreLabel && (
          <SubScore score={score} label={scoreLabel} />
        )}
        {typeof overall === 'number' && <OverallScore score={overall} />}
      </div>
      <div className="flex flex-col gap-8 md:gap-10">{children}</div>
    </section>
  )
}

export function OurTake({ text }: { text?: string }) {
  if (!text) return null
  return (
    <div className="rounded-2xl bg-background p-5 md:p-6">
      <Eyebrow>Our take</Eyebrow>
      <p className="mt-1.5 text-base leading-relaxed md:text-lg">{text}</p>
    </div>
  )
}

export function Eyebrow({
  children,
  className = 'text-muted-foreground',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`text-base ${className}`}>{children}</div>
}

/*
 * Only "bold" (money, comparisons) is a box. Everything else is an open
 * group under a thin rule, so the section reads as one page instead of a
 * wall of cards. A tone shows only as the coloured icon in its title, and
 * `tint` is kept for the pros and cons, as on the other reviews.
 */
const CARD_TONES = {
  bold: 'rounded-2xl bg-background p-5 md:p-6',
  open: 'border-t border-border pt-5',
}

const CARD_TINTS = {
  green: 'h-full rounded-2xl bg-[#e8fbe9] p-5 md:p-6',
  peach: 'h-full rounded-2xl bg-[#fff1e8] p-5 md:p-6',
}

export type CardTone = 'bold' | 'plain' | 'green' | 'red' | 'amber'

const boxed = (tone: CardTone) => tone === 'bold'

const TONE_ICON: Record<CardTone, ReactNode> = {
  bold: null,
  plain: null,
  green: <Check className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />,
  red: (
    <AlertTriangle
      className="h-5 w-5 shrink-0 text-destructive"
      aria-hidden="true"
    />
  ),
  amber: (
    <Lightbulb
      className="h-5 w-5 shrink-0 text-foreground"
      aria-hidden="true"
    />
  ),
}

/** The coloured icon that stands in for a tinted box */
export const toneIcon = (tone: CardTone) => TONE_ICON[tone]

export function Card({
  tone = 'bold',
  tint,
  className = '',
  children,
}: {
  tone?: CardTone
  tint?: keyof typeof CARD_TINTS
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={`min-w-0 ${tint ? CARD_TINTS[tint] : boxed(tone) ? CARD_TONES.bold : CARD_TONES.open} ${className}`}
    >
      {children}
    </div>
  )
}

export function CardTitle({
  className = 'mb-3',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <h3
      className={`flex items-center gap-2 text-lg font-extrabold md:text-title ${className}`}
    >
      {children}
    </h3>
  )
}

/**
 * Two topics side by side. The gap stays much wider than the one between
 * facts inside a topic, so the two never read as one section.
 */
export const TOPIC_COLUMNS = 'lg:grid-cols-[3fr_2fr] lg:gap-16 xl:gap-20'

export function Fact({
  label,
  value,
  sub,
  ruled = false,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  /** A line above, only for facts that aren't already under a group's rule */
  ruled?: boolean
}) {
  return (
    <div className={`min-w-0 ${ruled ? 'border-t border-border pt-2.5' : ''}`}>
      <Eyebrow>{label}</Eyebrow>
      <div className="font-heading-family mt-1 text-lg font-extrabold leading-snug">
        {value}
      </div>
      {sub && <div className="mt-0.5 text-sm text-muted-foreground">{sub}</div>}
    </div>
  )
}

export function Bullets({ items }: { items?: string[] }) {
  if (!items?.length) return null
  return (
    <ul className="flex list-disc flex-col gap-1.5 pl-5 text-base leading-relaxed">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function Pill({
  children,
  className = 'bg-background text-foreground',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-bold ${className}`}
    >
      {children}
    </span>
  )
}

/** Shows a list section only when it has something in it */
export const has = (list?: unknown[] | null) => !!list && list.length > 0

/** Extra videos for one section of the page; Shorts get a tall 9:16 player */
export function SectionVideos({
  review,
  section,
}: {
  review: CruiseReview
  section: string
}) {
  const videos = (review.videos ?? []).filter(
    (v) => v.url && v.section === section,
  )
  if (!videos.length) return null
  // Phones swipe sideways, so a long list of Shorts doesn't bury the page
  return (
    <div className="flex snap-x items-start gap-4 overflow-x-auto pb-2 md:flex-wrap md:overflow-visible md:pb-0">
      {videos.map((v) => {
        const { id, isShort } = parseYoutubeUrl(v.url)
        if (!id) return null
        return (
          <figure
            key={v._key}
            className={`shrink-0 snap-start ${isShort ? 'w-[200px] md:w-[220px]' : 'w-full max-w-xl'}`}
          >
            <YoutubePlayer
              id={id}
              title={v.title || 'Cruise video'}
              vertical={isShort}
            />
            {v.title && (
              <figcaption className="mt-2 text-sm font-bold">
                {v.title}
              </figcaption>
            )}
          </figure>
        )
      })}
    </div>
  )
}

/**
 * A card that starts folded on phones (tap the title to open it) and is
 * always open from tablets up. The text stays in the page either way.
 */
export function FoldCard({
  tone = 'plain',
  title,
  aside,
  subtitle,
  badge,
  foldable = true,
  children,
}: {
  tone?: CardTone
  title: ReactNode
  /** Phones only: small line under the title, e.g. "6 tips" */
  aside?: ReactNode
  /** Tablets up only: small line under the title, e.g. the venue */
  subtitle?: ReactNode
  /** A pill or score: beside the title, or on phones above the open text */
  badge?: ReactNode
  /** false when there is nothing more to open, so phones show just the title */
  foldable?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const icon = toneIcon(tone)
  const heading = (
    <span className="min-w-0 flex-1">
      <span className="font-heading-family flex items-center gap-2">
        {icon}
        {title}
      </span>
      {aside && (
        <span className="block text-sm font-normal text-muted-foreground">
          {aside}
        </span>
      )}
    </span>
  )
  return (
    // Phones: a plain tap row. Tablets up: an open group (or a box for "bold")
    <div
      className={`min-w-0 rounded-2xl bg-background ${
        boxed(tone)
          ? 'md:p-6'
          : 'md:rounded-none md:border-t md:border-border md:bg-transparent md:pt-5'
      }`}
    >
      <h3 className="text-lg font-extrabold md:hidden">
        {foldable ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((o) => !o)}
            className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
          >
            {heading}
            <ChevronDown
              className={`h-5 w-5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        ) : (
          <span className="flex min-h-14 items-center px-4 py-3">
            {heading}
          </span>
        )}
      </h3>
      {/* A long title pushes the badge to its own line, hence the row gap */}
      <div className="mb-3 hidden flex-wrap items-start justify-between gap-x-3 gap-y-2 md:flex">
        <div className="min-w-0">
          <CardTitle className="">
            {icon}
            {title}
          </CardTitle>
          {subtitle && (
            <div className="mt-1 text-sm text-muted-foreground">{subtitle}</div>
          )}
        </div>
        {badge}
      </div>
      <div
        id={id}
        className={`px-4 pb-4 md:block md:p-0 ${open ? '' : 'hidden'}`}
      >
        {badge && <div className="mb-2 md:hidden">{badge}</div>}
        {children}
      </div>
    </div>
  )
}

export interface SectionPhoto {
  _key?: string
  alt?: string
  caption?: string
  asset?: { _id?: string; _ref?: string }
}

/** Photos from the gallery for one section; phones swipe, tablets up get a row */
export function SectionPhotos({
  photos,
  onOpen,
}: {
  photos: SectionPhoto[]
  onOpen: () => void
}) {
  // One lonely photo looks like a mistake, so a section needs two
  if (photos.length < 2) return null
  return (
    <ul
      className="scrollbar-hide -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:gap-4 md:overflow-visible md:px-0"
      style={{
        gridTemplateColumns: `repeat(${Math.max(photos.length, 3)}, minmax(0, 1fr))`,
      }}
    >
      {photos.map((p, i) => (
        <li
          key={p._key ?? i}
          className="w-[72vw] shrink-0 snap-start md:w-auto"
        >
          <button
            type="button"
            onClick={onOpen}
            aria-label={`${p.caption || p.alt || 'Photo'}. Open all photos`}
            className="group block w-full text-left"
          >
            <span className="block aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
              <SanityImage
                image={p as any}
                width={800}
                height={600}
                alt={p.alt || ''}
                sizes="(min-width: 768px) 33vw, 72vw"
                className="h-full w-full object-cover"
              />
            </span>
            {p.caption && (
              <span className="mt-2 block text-sm text-muted-foreground group-hover:text-foreground">
                {p.caption}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}
