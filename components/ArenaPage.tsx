// components/ArenaPage.tsx

import { GameDayBox, GameDayRow } from 'components/arena/ArenaGameDay'
import ArenaGames from 'components/arena/ArenaGames'
import ArenaVideo from 'components/arena/ArenaVideo'
import Layout from 'components/BlogLayout'
import { formatDate } from 'components/PostDate'
import PostPageHead from 'components/PostPageHead'
import { usePhotoGallery } from 'hooks/usePhotoGallery'
import type { ArenaGameDay } from 'lib/arenaGameDay'
import calculateAverageRating from 'lib/calculateArenaRating'
import { computeTimelineEntries, getEffectiveRating } from 'lib/mergeRatings'
import { Arena, ArenaFoodReviewCard, Settings } from 'lib/sanity.queries'
import {
  Accessibility,
  Car,
  ChevronRight,
  Pizza,
  Sofa,
  Ticket,
  Users,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import Link from 'next/link'
import { arenaSharePhoto } from 'utils/arena/arenaUtils'
import { locationToSlug } from 'utils/locationSlug'

const ImageGallery = dynamic(() => import('./ImageGallery'), {
  loading: () => <div className="animate-pulse bg-muted h-96 rounded-lg"></div>,
})

import Footer from 'components/Footer'

import { FAQSection } from '@/components/ui/faq-section'
import { pastelLink } from '@/components/ui/pastel-styles'

import ArenaFoodItems from './ArenaFoodItems'
import ArenaFoodReviews from './ArenaFoodReviews'
import ArenaHotelStay from './ArenaHotelStay'
import ArenaStructuredData from './ArenaStructuredData'
import ArenaViewFromSeat from './ArenaViewFromSeat'
import BlogHeader from './BlogHeader'
import BreadcrumbStructuredData from './BreadcrumbStructuredData'
import FAQStructuredData from './FAQStructuredData'
import HeroPhotoGallery from './HeroPhotoGallery'
import ProConList from './ProConList'
import { ReviewActionBar } from './review/ReviewActions'
import ReviewSummaryPanel, {
  type ReviewChip,
} from './review/ReviewSummaryPanel'
import ReviewRating from './ReviewRating'
import RevisitTimeline from './RevisitTimeline'

interface ArenaPageProps {
  arena: Arena
  settings: Settings
  preview?: boolean
  loading?: boolean
  rank?: number | null
  totalVisited?: number
  isTied?: boolean
  foodReviews?: ArenaFoodReviewCard[]
  /** The city page to link to (Paradise, NV → "Las Vegas, NV") */
  cityLocation?: string | null
  /** Hotels and food we've reviewed in the arena's city */
  gameDay?: ArenaGameDay | null
}

const ratingIcons: Record<string, React.ReactElement> = {
  food: <Pizza className="h-5 w-5 mr-2" />,
  seatComfort: <Sofa className="h-5 w-5 mr-2" />,
  transportation: <Car className="h-5 w-5 mr-2" />,
  vibes: <Users className="h-5 w-5 mr-2" />,
  view: <Ticket className="h-5 w-5 mr-2" />,
  walkability: <Accessibility className="h-5 w-5 mr-2" />,
}

const ARENA_RATING_LABELS: Record<string, string> = {
  transportation: 'Transportation',
  walkability: 'Accessibility',
  seatComfort: 'Seat Comfort',
  food: 'Food & Concessions',
  view: 'Seat Value',
  vibes: 'Atmosphere & Vibes',
}

export default function ArenaPage({
  arena,
  settings,
  preview,
  loading,
  rank,
  totalVisited,
  isTied,
  foodReviews = [],
  cityLocation,
  gameDay,
}: ArenaPageProps) {
  const { title = 'Arena Review' } = settings || {}

  // --- Gallery setup ---
  const photoGalleryImages = arena.photoGallerySection
    ? [
        arena.photoGallerySection.mainImage,
        ...(arena.photoGallerySection.otherImages || []),
      ].filter(Boolean)
    : []

  const imageGalleryImages = arena.imageGallery || []
  const hasHeroPhotos = (arena.heroPhotos?.length ?? 0) > 0
  // heroPhotos replaces the legacy photoGallerySection; without it, keep the old
  // layout. `arena.gallery` is team logos, so it's never used as photos.
  const allGalleryImages = hasHeroPhotos
    ? imageGalleryImages
    : [...photoGalleryImages, ...imageGalleryImages]
  const rawGalleryImages =
    allGalleryImages.length > 0 || hasHeroPhotos
      ? allGalleryImages
      : [arena.arenaImage].filter(Boolean)

  const { heroImages, galleryImages, isOpen, openModal, closeModal } =
    usePhotoGallery(arena.heroPhotos, rawGalleryImages)

  // --- Rating calculations ---
  // Accumulate all revisit updates on top of the base rating
  const effectiveArenaReview = arena.arenaReview
    ? getEffectiveRating(
        arena.arenaReview as Record<string, number | undefined>,
        (arena.revisits ?? []).map((r) => ({
          visitDate: r.visitDate,
          ratingUpdates: r.ratingUpdates as Record<string, number | undefined>,
        })),
      )
    : arena.arenaReview

  const overall =
    arena.visited && effectiveArenaReview
      ? calculateAverageRating(effectiveArenaReview as any)
      : null

  // Ratings at a glance: the 6 arena scores, best first
  const glanceRatings: Record<string, number> | null = effectiveArenaReview
    ? (Object.fromEntries(
        Object.entries(effectiveArenaReview)
          .filter(
            ([key, value]) =>
              key in ARENA_RATING_LABELS && typeof value === 'number',
          )
          .sort((a, b) => (b[1] as number) - (a[1] as number)),
      ) as Record<string, number>)
    : null

  // --- Revisit timeline ---
  const originalRatingResult = arena.arenaReview
    ? calculateAverageRating(arena.arenaReview as any)
    : null

  const timelineEntries =
    arena.revisits?.length && arena.arenaReview
      ? computeTimelineEntries(
          arena.arenaReview as Record<string, number | undefined>,
          (arena.revisits ?? []).map((r) => ({
            visitDate: r.visitDate,
            notes: r.notes,
            ratingUpdates: r.ratingUpdates as Record<
              string,
              number | undefined
            >,
          })),
          ARENA_RATING_LABELS,
        ).map((entry) => {
          const result = calculateAverageRating(entry.accumulatedState as any)
          return {
            visitDate: entry.visitDate,
            notes: entry.notes,
            deltas: entry.deltas,
            displayRating: result.average,
            textRating: result.textRating,
            color: result.color,
          }
        })
      : []

  // --- Facts for the side panel ---
  const teamsGallery = (arena.gallery ?? []) as any[]
  const attendedTeams = teamsGallery.filter((t) => t.played && t.name)
  // Home teams first (the ones we saw play lead); one-off games get their own chip
  const homeTeams = teamsGallery
    .filter((t) => t.name && !t.specialGame)
    .sort((a, b) => Number(Boolean(b.played)) - Number(Boolean(a.played)))
  const specialTeams = teamsGallery.filter((t) => t.name && t.specialGame)
  const specialLeagues = [
    ...new Set(specialTeams.map((t) => String(t.teamType ?? '').toUpperCase())),
  ].filter(Boolean)
  const specialGameCount = specialTeams.reduce(
    (sum: number, t: any) =>
      sum + (t.attendedGames?.length || t.timesAttended || 1),
    0,
  )
  // Prefer attendedGames.length when games are entered; fall back to timesAttended
  const totalGamesAttended = attendedTeams.reduce(
    (sum: number, t: any) =>
      sum +
      (t.attendedGames?.length > 0
        ? t.attendedGames.length
        : (t.timesAttended ?? 1)),
    0,
  )
  const firstGame = attendedTeams
    .flatMap((t: any) => (t.attendedGames ?? []).map((g: any) => g.gameDate))
    .filter(Boolean)
    .sort()[0]
  const firstVisit = firstGame || arena.date

  const chips: ReviewChip[] = [
    !arena.visited && { label: 'On our bucket list', tone: 'dark' as const },
    ...homeTeams
      .filter((t: any) => t.name)
      .slice(0, 3)
      .map((t: any) => ({
        label: t.teamType
          ? `${String(t.teamType).toUpperCase()} · ${t.name}`
          : t.name,
        tone: 'indigo' as const,
      })),
    specialTeams.length > 0 && {
      label: `Special ${specialLeagues.join(' & ')}${specialLeagues.length ? ' ' : ''}game${specialGameCount === 1 ? '' : 's'}`,
      tone: 'pink' as const,
    },
    rank != null &&
      totalVisited != null &&
      totalVisited > 0 && {
        label: `Ranked #${rank} of ${totalVisited}${isTied ? ' (tied)' : ''}`,
        tone: 'amber' as const,
      },
    arena.buildDate && { label: `Built ${arena.buildDate.slice(0, 4)}` },
    arena.capacity && { label: `${arena.capacity.toLocaleString()} seats` },
    // One visit: "Visited on Nov 14, 2026". More than one:
    // "Visited 4 times · first on Aug 11, 2022".
    totalGamesAttended === 1 &&
      firstVisit && { label: `Visited on ${formatDate(firstVisit)}` },
    totalGamesAttended > 1 && {
      label: `Visited ${totalGamesAttended} times${firstVisit ? ` · first on ${formatDate(firstVisit)}` : ''}`,
    },
  ].filter(Boolean) as ReviewChip[]

  const cityHref = arena.location
    ? `/city/${locationToSlug(cityLocation || arena.location)}?from=${arena.slug}`
    : undefined
  const cityName = (cityLocation || arena.location || '').split(',')[0].trim()

  const hasBottomLine =
    arena.prosConsVerdict &&
    (arena.prosConsVerdict.positives?.length ||
      arena.prosConsVerdict.negatives?.length ||
      arena.prosConsVerdict.verdict)

  return (
    <div>
      <PostPageHead
        settings={settings}
        post={
          {
            ...arena,
            title: arena.name,
            coverImage: arenaSharePhoto(arena),
          } as any
        }
        contentType="arena"
      />
      {/* Bucket-list arenas have little to read yet: keep them out of
          Google until we've visited (they're left out of the sitemap too) */}
      {!arena.visited && (
        <Head>
          <meta name="robots" content="noindex, follow" />
        </Head>
      )}
      <ArenaStructuredData arena={arena} />
      <BreadcrumbStructuredData
        items={[
          { name: 'Home', url: '/' },
          { name: 'Arenas', url: '/arenas' },
          { name: arena.name ?? 'Arena', url: `/arena/${arena.slug ?? ''}` },
        ]}
      />
      {(arena.faqs?.length ?? 0) > 0 && (
        <FAQStructuredData faqs={arena.faqs!} />
      )}

      <Layout preview={preview} loading={loading}>
        <BlogHeader title={title} level={2} />

        <div className="theme-pastel bg-white text-foreground">
          <article className="container mx-auto max-w-7xl px-4 pb-28 pt-6 md:px-6 md:pt-10 xl:pb-20">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 flex-wrap"
            >
              <Link
                href="/"
                className="hover:text-foreground transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              <Link
                href="/arenas"
                className="hover:text-foreground transition-colors"
              >
                Arenas
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              <span className="text-foreground line-clamp-1">{arena.name}</span>
            </nav>

            {/* Same layout as the hotel review page: photos and the review on
              the right, the summary panel sticky on the left on large
              screens. Phones: photos → panel → review. */}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)] xl:gap-10">
              {galleryImages.length > 0 && (
                <div className="min-w-0 xl:col-start-2 xl:row-start-1">
                  <HeroPhotoGallery
                    images={heroImages}
                    onShowAllPhotos={openModal}
                    bare
                  />
                </div>
              )}

              <aside className="self-start xl:sticky xl:top-24 xl:col-start-1 xl:row-span-2 xl:row-start-1">
                <ReviewSummaryPanel
                  title={arena.name ?? 'Arena'}
                  placeName={arena.name ?? 'Arena'}
                  location={arena.location}
                  score={
                    overall
                      ? {
                          displayRating: overall.average,
                          textRating: overall.textRating,
                        }
                      : undefined
                  }
                  chips={chips}
                  subtitle={
                    arena.currentName ? (
                      <span className="inline-flex rounded-lg bg-muted px-3 py-1.5 text-sm xl:bg-white text-muted-foreground">
                        Now called&nbsp;
                        <b className="font-bold text-foreground">
                          {arena.currentName}
                        </b>
                      </span>
                    ) : undefined
                  }
                  footnote={
                    arena.venueNote ? (
                      <span className="italic">{arena.venueNote}</span>
                    ) : undefined
                  }
                  arenasInCity={[]}
                >
                  {gameDay ? (
                    <GameDayBox gameDay={gameDay} />
                  ) : (
                    cityHref && (
                      <Link
                        href={cityHref}
                        className={`flex min-h-11 items-center font-bold ${pastelLink}`}
                      >
                        {cityName} game-day guide
                      </Link>
                    )
                  )}
                </ReviewSummaryPanel>
              </aside>

              <div className="flex min-w-0 flex-col gap-12 xl:col-start-2 xl:row-start-2 md:gap-16 [&_.container]:px-0 [&>section]:my-0">
                {arena.verdictHeadline && (
                  <section className="flex flex-col gap-3">
                    <span className="text-base text-muted-foreground">
                      Our take
                    </span>
                    <p className="font-heading-family text-title font-extrabold leading-tight text-foreground md:text-section">
                      {arena.verdictHeadline}
                    </p>
                  </section>
                )}

                {/* The review first: scores, verdict, seats and food */}
                {overall && glanceRatings && (
                  <ReviewRating
                    ratings={glanceRatings}
                    ratingIcons={ratingIcons}
                    labels={ARENA_RATING_LABELS}
                    title="Ratings at a glance"
                    variant="glance"
                  />
                )}

                {hasBottomLine && (
                  <ProConList
                    positives={arena.prosConsVerdict!.positives}
                    negatives={arena.prosConsVerdict!.negatives}
                    verdict2={arena.prosConsVerdict!.verdict}
                    layout="verdictFirst"
                  />
                )}

                {(arena.viewFromSeat?.length ?? 0) > 0 && (
                  <ArenaViewFromSeat
                    viewFromSeat={arena.viewFromSeat!}
                    viewScore={effectiveArenaReview?.view as number | undefined}
                  />
                )}

                {(arena.arenaFoodItems?.length ?? 0) > 0 && (
                  <ArenaFoodItems food={arena.arenaFoodItems!} />
                )}

                {/* Then our visits: games, history and video */}
                <ArenaGames teams={teamsGallery} />

                {timelineEntries.length > 0 &&
                  originalRatingResult &&
                  arena.date && (
                    <RevisitTimeline
                      originalDate={arena.date}
                      originalDisplayRating={originalRatingResult.average}
                      originalTextRating={originalRatingResult.textRating}
                      originalColor={originalRatingResult.color}
                      entries={timelineEntries}
                    />
                  )}

                {arena.videoUrl && (
                  <ArenaVideo
                    url={arena.videoUrl}
                    poster={arena.heroPhotos?.[0] ?? arena.arenaImage}
                    arenaName={arena.name ?? 'the arena'}
                    description={
                      arena.excerpt ||
                      `Our experience visiting ${arena.name}: tips, food, seating and atmosphere.`
                    }
                    date={arena.date}
                  />
                )}

                {/* Then planning your own trip */}
                {(arena.hotelStays?.length ?? 0) > 0 && (
                  <ArenaHotelStay
                    hotelStays={arena.hotelStays!}
                    arenaDate={arena.date}
                  />
                )}

                {gameDay ? (
                  <GameDayRow gameDay={gameDay} />
                ) : (
                  foodReviews.length > 0 && (
                    <ArenaFoodReviews foodReviews={foodReviews} />
                  )
                )}

                {(arena.faqs?.length ?? 0) > 0 && (
                  <FAQSection
                    title={`${arena.name}: your questions`}
                    items={arena.faqs!}
                  />
                )}
              </div>
            </div>
          </article>
          <ReviewActionBar
            placeName={arena.name ?? 'Arena'}
            location={arena.location}
          />
        </div>

        {galleryImages.length > 0 && (
          <ImageGallery
            images={galleryImages}
            isOpen={isOpen}
            openModal={openModal}
            closeModal={closeModal}
            showInlineGrid={false}
          />
        )}
        <Footer />
      </Layout>
    </div>
  )
}
