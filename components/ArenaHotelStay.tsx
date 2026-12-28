import { cardName } from 'components/listing/ListingCard'
import { calculateRating } from 'lib/calculateRating'
import { hotelScoreOptions } from 'lib/poolExpected'
import { HOTEL_WEIGHTS } from 'lib/ratingWeights'
import { urlForImage } from 'lib/sanity.image'
import Image from 'next/image'
import Link from 'next/link'

import { pastelLink } from '@/components/ui/pastel-styles'
import ScoreChip from '@/components/ui/score-chip'

import SectionTitle from './SectionTitle'

interface HotelStayData {
  visitDate?: string
  hotel?: {
    title?: string
    slug?: string
    location?: string
    category?: string
    coverImage?: any
    hotelRating?: Record<string, number>
  }
  hotelName?: string
  nightsStayed?: number
}

interface ArenaHotelStayProps {
  hotelStays: HotelStayData[]
  arenaDate?: string
}

function HotelStayCard({ stay }: { stay: HotelStayData }) {
  const { hotel, hotelName, nightsStayed } = stay
  const hasReview = !!hotel?.slug
  // "Thompson Denver Hotel Review" → "Thompson Denver", as on the listing cards
  const displayName = hotel?.title ? cardName(hotel.title) : hotelName
  if (!displayName) return null

  const ratingResult = hotel?.hotelRating
    ? calculateRating(
        hotel.hotelRating as Record<string, number>,
        HOTEL_WEIGHTS,
        undefined,
        hotelScoreOptions(hotel),
      )
    : null

  const nightsLabel = nightsStayed
    ? `${nightsStayed} night${nightsStayed !== 1 ? 's' : ''}`
    : null

  return (
    <div className="flex max-w-2xl items-center gap-4 rounded-2xl bg-background p-4">
      {hasReview && hotel?.coverImage && (
        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-32">
          <Image
            src={urlForImage(hotel.coverImage)
              .width(256)
              .height(192)
              .fit('crop')
              .url()}
            alt={`${displayName} hotel`}
            fill
            className="object-cover"
            sizes="128px"
            loading="lazy"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <h3 className="text-lg font-bold leading-tight">{displayName}</h3>
        <p className="text-sm text-muted-foreground">
          {[hotel?.location, nightsLabel].filter(Boolean).join(' · ')}
        </p>
        {hasReview && (
          <Link
            href={`/hotel/${hotel!.slug}`}
            className={`-mb-1 py-1 font-bold ${pastelLink}`}
          >
            Read our review
          </Link>
        )}
      </div>

      {ratingResult && (
        <ScoreChip
          score={Number(ratingResult.displayRating)}
          textRating={ratingResult.textRating}
          className="shrink-0 self-start"
        />
      )}
    </div>
  )
}

function formatDateLabel(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

export default function ArenaHotelStay({
  hotelStays,
  arenaDate,
}: ArenaHotelStayProps) {
  const validStays = hotelStays.filter(
    (s) => s.hotel?.title || s.hotel?.slug || s.hotelName,
  )
  if (validStays.length === 0) return null

  const isMultiple = validStays.length > 1

  return (
    <section>
      <SectionTitle header="Where we stayed" flush />
      <div>
        <div className="flex flex-col gap-6">
          {validStays.map((stay, i) => {
            // Use the stay's explicit date, fall back to the arena's visit date for single stays
            const resolvedDate =
              stay.visitDate ?? (!isMultiple ? arenaDate : undefined)
            const dateLabel = resolvedDate
              ? formatDateLabel(resolvedDate)
              : null

            return (
              <div key={stay.visitDate ?? i}>
                {dateLabel && (
                  <p className="mb-2 text-sm text-muted-foreground">
                    {dateLabel}
                  </p>
                )}
                <HotelStayCard stay={stay} />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
