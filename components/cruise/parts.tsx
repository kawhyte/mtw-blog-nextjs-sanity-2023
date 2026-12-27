import SanityImage from 'components/SanityImage'
import { scoreCircleClass, scoreTextClass } from 'components/ui/score-circle'
import { calculateRating } from 'lib/calculateRating'
import type { CruiseReview } from 'lib/sanity.queries'
import { youtubeEmbed } from 'lib/youtubeEmbed'
import { ChevronDown } from 'lucide-react'
import { type ReactNode, useId, useState } from 'react'

// Small building blocks shared by the cruise review sections

/** A 0 to 10 score as the site's 5-point circle, coloured by its band */
export function ScoreCircle({
  score,
  size = 'md',
}: {
  score: number
  size?: 'sm' | 'md' | 'lg'
}) {
  const { displayRating, textRating } = calculateRating({ s: score }, { s: 1 })
  const box = {
    sm: 'h-10 w-10 text-sm',
    md: 'h-12 w-12 text-base',
    lg: 'h-14 w-14 text-lg',
  }[size]
  return (
    <span
      role="img"
      aria-label={`Rated ${displayRating} out of 5, ${textRating}`}
      className={`font-heading-family flex shrink-0 items-center justify-center rounded-full pt-[0.15em] font-extrabold ${box} ${scoreCircleClass(textRating)}`}
    >
      {displayRating}
    </span>
  )
}

/** Score circle plus its word, e.g. "4.1 Great · Cabin score" */
export function ScoreWithLabel({
  score,
  label,
}: {
  score: number
  label: string
}) {
  const { textRating } = calculateRating({ s: score }, { s: 1 })
  return (
    <div className="flex items-center gap-3">
      <ScoreCircle score={score} size="lg" />
      <div>
        <div
          className={`font-heading-family text-base font-extrabold ${scoreTextClass(textRating)}`}
        >
          {textRating}
        </div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </div>
    </div>
  )
}

/** One section of the review, with the heading rule and an optional score */
export function CruiseSection({
  id,
  title,
  score,
  scoreLabel,
  children,
}: {
  id: string
  title: string
  score?: number
  scoreLabel?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-32 pt-12 md:pt-16">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-border-bold pb-4">
        <h2 className="text-section font-extrabold md:text-page">{title}</h2>
        {typeof score === 'number' && scoreLabel && (
          <ScoreWithLabel score={score} label={scoreLabel} />
        )}
      </div>
      <div className="flex flex-col gap-5 md:gap-6">{children}</div>
    </section>
  )
}

export function OurTake({ text }: { text?: string }) {
  if (!text) return null
  return (
    <div className="rounded-2xl bg-primary-soft-background px-5 py-4 md:px-6 md:py-5">
      <Eyebrow>Our take</Eyebrow>
      <p className="mt-1.5 text-base font-semibold leading-relaxed md:text-lg">
        {text}
      </p>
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
  return (
    <div
      className={`text-xs font-extrabold uppercase tracking-[0.1em] ${className}`}
    >
      {children}
    </div>
  )
}

const CARD_TONES = {
  bold: 'border-[3px] border-border-bold bg-card',
  plain: 'border-2 border-border bg-card',
  dashed: 'border-[3px] border-dashed border-muted-foreground bg-card',
  green: 'border-2 border-green-200 bg-green-50',
  red: 'border-2 border-red-200 bg-red-50',
  amber: 'border-2 border-amber-200 bg-amber-50',
  success: 'border-[3px] border-success bg-card',
}

export function Card({
  tone = 'bold',
  className = '',
  children,
}: {
  tone?: keyof typeof CARD_TONES
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={`min-w-0 rounded-2xl p-4 md:p-5 ${CARD_TONES[tone]} ${className}`}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-3 flex items-center gap-2 text-lg font-extrabold md:text-title">
      {children}
    </h3>
  )
}

export function Fact({
  label,
  value,
  sub,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
}) {
  return (
    <div className="min-w-0 rounded-xl border-2 border-border bg-card px-4 py-3">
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
  className = 'border border-border bg-card text-foreground',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-bold ${className}`}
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
        const { src, isShort } = youtubeEmbed(v.url)
        return (
          <figure
            key={v._key}
            className={`shrink-0 snap-start ${isShort ? 'w-[200px] md:w-[220px]' : 'w-full max-w-xl'}`}
          >
            <div
              className={`overflow-hidden rounded-2xl border-[3px] border-border-bold bg-border-bold ${isShort ? 'aspect-[9/16]' : 'aspect-video'}`}
            >
              <iframe
                src={src}
                title={v.title || 'Cruise video'}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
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
  tone = 'bold',
  title,
  aside,
  badge,
  foldable = true,
  children,
}: {
  tone?: keyof typeof CARD_TONES
  title: ReactNode
  /** Phones only: small line under the title, e.g. "6 tips" */
  aside?: ReactNode
  /** A pill or score: beside the title, or on phones above the open text */
  badge?: ReactNode
  /** false when there is nothing more to open, so phones show just the title */
  foldable?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const heading = (
    <span className="min-w-0 flex-1">
      <span className="font-heading-family flex items-center gap-2">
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
    <div className={`min-w-0 rounded-2xl md:p-5 ${CARD_TONES[tone]}`}>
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
              className={`h-5 w-5 shrink-0 text-primary transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        ) : (
          <span className="flex min-h-14 items-center px-4 py-3">
            {heading}
          </span>
        )}
      </h3>
      <div className="hidden flex-wrap items-start justify-between gap-x-3 md:flex">
        <CardTitle>{title}</CardTitle>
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
            <span className="block aspect-[4/3] overflow-hidden rounded-2xl border-[3px] border-border-bold bg-border-bold">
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
