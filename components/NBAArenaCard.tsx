import Link from 'next/link'
import React from 'react'

import { pastelPhotoRing } from '@/components/ui/pastel-styles'
import ScoreChip from '@/components/ui/score-chip'

import { formatDate } from './PostDate'
import SanityImage from './SanityImage'

interface NBAArenaCardProps {
  arenaImageSrc: any
  arenaName: string
  alt: string
  location: string
  dateVisited: string
  visited: boolean
  slug: string
  averageRating: string
  textRating: string
  rank?: number
  priority?: boolean
  revisitCount?: number
}

/**
 * One arena on /arenas, in the pastel look (use inside `.theme-pastel`).
 * Phones get a row: small photo, name, score. From 640px it's a photo with
 * the rank and score on its corners and the name underneath.
 */
const NBAArenaCard = React.memo(function NBAArenaCard({
  arenaImageSrc,
  arenaName,
  alt,
  location,
  dateVisited,
  visited,
  slug,
  averageRating,
  textRating,
  rank,
  priority = false,
  revisitCount,
}: NBAArenaCardProps) {
  const hasImage =
    arenaImageSrc?.asset?._ref != null || arenaImageSrc?.asset?._id != null
  const score = Number(averageRating)
  const isTopPick = rank === 1

  const details = [
    location,
    visited && dateVisited ? formatDate(dateVisited) : null,
    revisitCount
      ? revisitCount === 1
        ? 'Revisited'
        : `${revisitCount + 1} visits`
      : null,
    visited ? null : 'Still to go',
  ].filter(Boolean)

  const card = (
    <>
      <div
        className={`relative aspect-square w-26 shrink-0 overflow-hidden rounded-2xl bg-muted sm:aspect-[8/5] sm:w-full ${pastelPhotoRing} ${
          visited ? '' : 'grayscale'
        }`}
      >
        {hasImage && (
          <SanityImage
            image={arenaImageSrc}
            width={800}
            height={500}
            alt={alt}
            className="h-full w-full object-cover object-center"
            loading={priority ? 'eager' : 'lazy'}
            priority={priority}
            sizes="(max-width: 639px) 104px, (max-width: 1023px) 50vw, 33vw"
          />
        )}
        {!!rank && (
          <span
            className={`absolute left-0 top-0 flex h-8 min-w-10 items-center justify-center whitespace-nowrap rounded-br-xl px-2 text-base font-bold leading-none tracking-tight text-foreground sm:h-10.5 sm:min-w-12.5 sm:px-3 sm:text-xl ${
              isTopPick ? 'bg-pastel-butter' : 'bg-white'
            }`}
          >
            #{rank}
            {isTopPick && (
              <span className="ml-1.5 hidden text-base tracking-normal sm:inline">
                Whytes’ Top Pick
              </span>
            )}
          </span>
        )}
        {score > 0 && (
          <ScoreChip
            score={score}
            textRating={textRating}
            className="absolute right-2.5 top-2.5 max-sm:hidden"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3
          className={`line-clamp-2 text-lg font-bold leading-tight sm:line-clamp-1 sm:text-xl ${
            visited ? 'group-hover:text-primary' : ''
          }`}
        >
          {arenaName}
        </h3>
        <p className="text-sm text-muted-foreground sm:text-base">
          {/* Lines break between details, never inside a date */}
          {details.map((detail, i) => (
            <React.Fragment key={detail}>
              <span className="whitespace-nowrap">
                {detail}
                {i < details.length - 1 && ' ·'}
              </span>{' '}
            </React.Fragment>
          ))}
        </p>
      </div>

      {score > 0 && (
        <ScoreChip
          score={score}
          textRating={textRating}
          className="shrink-0 sm:hidden"
        />
      )}
    </>
  )

  const layout =
    'flex items-center gap-3.5 sm:flex-col sm:items-stretch sm:gap-3'

  return visited ? (
    <Link href={`/arena/${slug}`} className={`group ${layout}`}>
      {card}
    </Link>
  ) : (
    <div className={layout}>{card}</div>
  )
})

export default NBAArenaCard
