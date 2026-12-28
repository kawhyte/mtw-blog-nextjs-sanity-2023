import { diningTypeLabel } from 'lib/foodDining'
import { urlForImage } from 'lib/sanity.image'
import type { ArenaFoodReviewCard } from 'lib/sanity.queries'
import Image from 'next/image'
import Link from 'next/link'

import { pastelLink } from '@/components/ui/pastel-styles'

import SectionTitle from './SectionTitle'

interface ArenaFoodReviewsProps {
  foodReviews: ArenaFoodReviewCard[]
}

export default function ArenaFoodReviews({
  foodReviews,
}: ArenaFoodReviewsProps) {
  if (!foodReviews || foodReviews.length === 0) return null

  return (
    <section>
      <SectionTitle header="Where we ate nearby" flush />
      <div className="grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
        {foodReviews.map((review) => {
          const hasImage =
            review.coverImage?.asset?._ref || review.coverImage?.asset?._id

          return (
            <div
              key={review._id}
              className="flex items-center gap-4 rounded-2xl bg-background p-4"
            >
              {hasImage && (
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={urlForImage(review.coverImage)
                      .width(192)
                      .height(160)
                      .fit('crop')
                      .url()}
                    alt={review.title || 'Food review'}
                    fill
                    className="object-cover"
                    sizes="96px"
                    loading="lazy"
                  />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                <h3 className="line-clamp-2 text-lg font-bold leading-tight">
                  {review.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {[diningTypeLabel(review.diningType), review.location]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <Link
                  href={`/food/${review.slug}`}
                  className={`-mb-1 py-1 font-bold ${pastelLink}`}
                >
                  Read our review
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
