import { FoodReview, HotelReview } from 'lib/sanity.queries'
import Head from 'next/head'

import { calculateRating } from '../lib/calculateRating'
import { withInternetRating } from '../lib/mbpsToRating'
import {
  FOOD_WEIGHTS,
  HOTEL_WEIGHTS,
  TAKEOUT_WEIGHTS,
} from '../lib/ratingWeights'

interface ReviewStructuredDataProps {
  review: HotelReview | FoodReview
  reviewType: 'hotel' | 'food'
  pageUrl: string
  imageUrl: string
  /** The rating after any revisits (what the page shows). Defaults to the first visit's. */
  currentRating?: Record<string, number | undefined>
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || ''

export default function ReviewStructuredData({
  review,
  reviewType,
  pageUrl,
  imageUrl,
  currentRating,
}: ReviewStructuredDataProps) {
  // The same overall score the page shows, so a revisit updates it here too
  const rating =
    reviewType === 'hotel'
      ? calculateRating(
          currentRating ??
            withInternetRating(
              (review as HotelReview).hotelRating as Record<
                string,
                number | undefined
              >,
              (review as HotelReview).internetSpeed,
            ),
          HOTEL_WEIGHTS,
        )
      : calculateRating(
          currentRating ??
            ((review as FoodReview).diningType === 'takeout'
              ? (review as FoodReview).takeoutRating
              : (review as FoodReview).foodRating),
          (review as FoodReview).diningType === 'takeout'
            ? TAKEOUT_WEIGHTS
            : FOOD_WEIGHTS,
        )

  // "Hyatt Centric Mountain View Review" names the review, not the hotel
  const placeName = (review.title ?? '')
    .replace(/\s+((hotel|restaurant)\s+)?review$/i, '')
    .trim()
  // A revisit is the latest change to the review
  const lastVisit = [
    review.date,
    ...(review.revisits ?? []).map((r) => r.visitDate),
  ]
    .filter(Boolean)
    .sort()
    .pop()

  const verdictText = Array.isArray(review.verdict)
    ? review.verdict
        .map((block: any) =>
          block._type === 'block'
            ? block.children?.map((child: any) => child.text).join('')
            : '',
        )
        .join(' ')
    : review.verdict
  // On a revisit, lead with what we found last time
  const latestSummary = [...(review.revisits ?? [])]
    .sort((a, b) => (a.visitDate < b.visitDate ? 1 : -1))
    .find((r: any) => r.summary)?.summary as string | undefined

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Review',
    '@id': pageUrl,
    itemReviewed: {
      '@type': reviewType === 'hotel' ? 'Hotel' : 'Restaurant',
      name: placeName,
      ...(review.location && { address: review.location }),
      ...(reviewType === 'food' && {
        servesCuisine: 'Various',
        priceRange: '$-$$$$',
      }),
      image: imageUrl,
    },
    author: {
      '@type': 'Organization',
      name: 'Meet the Whytes',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Meet the Whytes',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/MeettheWhytes.jpg`,
      },
    },
    datePublished: review.date,
    dateModified: lastVisit ?? review.date,
    // Same number and scale readers see on the page, e.g. 3.7 out of 5
    reviewRating: {
      '@type': 'Rating',
      ratingValue: rating.displayRating,
      bestRating: '5',
      worstRating: '0',
      description: rating.textRating,
    },
    headline: `${placeName} review`,
    reviewBody:
      [latestSummary, verdictText].filter(Boolean).join(' ') ||
      `Our review of ${placeName}.`,
    url: pageUrl,
    image: imageUrl,
  }

  return (
    <Head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
    </Head>
  )
}
