import BlogHeader from 'components/BlogHeader'
import Layout from 'components/BlogLayout'
import CruiseDining from 'components/cruise/CruiseDining'
import {
  ActivitiesSection,
  CabinSection,
  CostSection,
  FaqSection,
  PortsSection,
  ShipSection,
  VerdictSection,
} from 'components/cruise/CruiseSections'
import CruiseSummaryPanel from 'components/cruise/CruiseSummaryPanel'
import { Eyebrow, SectionPhotos } from 'components/cruise/parts'
import Footer from 'components/Footer'
import ImageGallery from 'components/ImageGallery'
import PostPageHead from 'components/PostPageHead'
import PostTitle from 'components/PostTitle'
import { chipColor } from 'components/ui/score-chip'
import { usePhotoGallery } from 'hooks/usePhotoGallery'
import { BEST_FOR, cruiseOverall, RATING_LABELS } from 'lib/cruiseFormat'
import * as demo from 'lib/demo.data'
import type { CruiseReview, Settings } from 'lib/sanity.queries'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import BreadcrumbStructuredData from './BreadcrumbStructuredData'
import FAQStructuredData from './FAQStructuredData'
import HeroPhotoGallery from './HeroPhotoGallery'

export interface CruiseReviewPageProps {
  preview?: boolean
  loading?: boolean
  review: CruiseReview
  settings: Settings
}

const JUMP_LINKS: [string, string][] = [
  ['ship', 'Ship'],
  ['cabin', 'Cabin'],
  ['cost', 'Cost'],
  ['dining', 'Dining'],
  ['activities', 'Activities'],
  ['ports', 'Ports'],
  ['verdict', 'Verdict'],
  ['faq', 'FAQ'],
]

const SECTION_PHOTOS_MAX = 4

/**
 * Up to 4 photos for one section, by the category set in the Studio. They
 * follow the gallery's order there, so dragging a photo up brings it in; the
 * hero photos only fill in when the gallery runs short.
 */
const photosFor = (review: CruiseReview, categories: string[]) => {
  const heroIds = new Set(review.heroPhotos?.map((p: any) => p.asset?._id))
  const gallery = (review.gallery ?? []).filter(
    (p: any) => !heroIds.has(p.asset?._id),
  )
  return categories
    .flatMap((category) =>
      [...gallery, ...(review.heroPhotos ?? [])].filter(
        (p: any) => p.asset?._id && p.category === category,
      ),
    )
    .slice(0, SECTION_PHOTOS_MAX)
}

/** "On this page" links; sticks under the navbar and marks the section in view */
function JumpNav() {
  const [links, setLinks] = useState(JUMP_LINKS)
  const [active, setActive] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    // Empty sections aren't rendered, so drop their links
    const present = JUMP_LINKS.filter(([id]) => document.getElementById(id))
    setLinks(present)
    // A thin line 40% down the screen: the section crossing it is the one being
    // read. A taller band can hold two sections at once and mark the wrong one
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.filter((e) => e.isIntersecting).pop()
        if (current) setActive(current.target.id)
      },
      { rootMargin: '-39.9% 0px -60% 0px' },
    )
    present.forEach(([id]) => observer.observe(document.getElementById(id)!))
    return () => observer.disconnect()
  }, [])

  // Phones can't fit every link, so slide the row to keep the current one
  // centered. Moves only the row: scrollIntoView would also move the page
  useEffect(() => {
    const list = listRef.current
    const link = list?.querySelector('[aria-current]')
    if (!list || !link) return
    const row = list.getBoundingClientRect()
    const box = link.getBoundingClientRect()
    list.scrollBy({
      left: box.left + box.width / 2 - (row.left + row.width / 2),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    })
  }, [active])

  return (
    <nav
      aria-label="On this page"
      className="sticky top-[69px] z-30 -mx-4 mt-8 border-y border-border bg-white md:-mx-6 md:mt-10"
    >
      <ul
        ref={listRef}
        className="flex overflow-x-auto px-2 [scrollbar-width:none] md:justify-center md:px-6"
      >
        {links.map(([id, label]) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
              className={`flex min-h-11 items-center border-b-[3px] px-3 text-base font-bold whitespace-nowrap transition-colors md:px-4 ${
                active === id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-foreground hover:text-primary'
              }`}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function CruiseReviewPageContent({
  preview,
  loading,
  review,
  settings,
}: CruiseReviewPageProps) {
  const { title = demo.title } = settings || {}
  const overall = cruiseOverall(review)
  const { heroImages, galleryImages, isOpen, openModal, closeModal } =
    usePhotoGallery(review.heroPhotos, [
      review.coverImage,
      ...(review.gallery || []),
    ])
  const verdictText = review.verdict
    ?.flatMap((block: any) => block.children?.map((c: any) => c.text) ?? [])
    .join(' ')
    .trim()
  const ratings = RATING_LABELS.filter(
    ([key]) => typeof review.cruiseRating?.[key] === 'number',
  )
  const sectionPhotos = (...categories: string[]) => (
    <SectionPhotos photos={photosFor(review, categories)} onOpen={openModal} />
  )
  const path = `/cruise/${review.slug}`
  const shipName = review.shipName || review.title

  return (
    <div>
      <PostPageHead
        settings={settings}
        post={review as any}
        contentType="cruise"
      />
      <BreadcrumbStructuredData
        items={[
          { name: 'Home', url: '/' },
          { name: 'Cruises', url: '/cruises' },
          { name: shipName, url: path },
        ]}
      />
      {!!review.faqs?.length && <FAQStructuredData faqs={review.faqs} />}

      <Layout preview={preview} loading={loading}>
        <BlogHeader title={title} level={2} />

        <div className="theme-pastel bg-white text-foreground">
          <article className="container mx-auto max-w-7xl px-4 pb-16 pt-6 md:px-6 md:pt-10">
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
            >
              <Link
                href="/"
                className="transition-colors hover:text-foreground"
              >
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              <Link
                href="/cruises"
                className="transition-colors hover:text-foreground"
              >
                Cruises
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1 text-foreground">{shipName}</span>
            </nav>

            {/* Photos and verdict on the right, the summary panel on the left
              on large screens. On phones: photos, panel, then the verdict. */}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[380px_minmax(0,1fr)] xl:gap-8">
              {galleryImages.length > 0 && (
                <div className="min-w-0 xl:col-start-2 xl:row-start-1">
                  <HeroPhotoGallery
                    images={heroImages}
                    onShowAllPhotos={openModal}
                    bare
                  />
                </div>
              )}

              <aside className="self-start xl:col-start-1 xl:row-span-2 xl:row-start-1">
                <CruiseSummaryPanel review={review} overall={overall} />
              </aside>

              <div className="flex min-w-0 flex-col gap-6 xl:col-start-2 xl:row-start-2">
                {(review.verdictHeadline || verdictText) && (
                  <section className="flex flex-col gap-3">
                    <Eyebrow>Our take</Eyebrow>
                    {review.verdictHeadline && (
                      <p className="font-heading-family text-title font-extrabold leading-tight md:text-section">
                        {review.verdictHeadline}
                      </p>
                    )}
                    {verdictText && (
                      <p className="text-base leading-relaxed md:text-lg">
                        {verdictText}
                      </p>
                    )}
                    {!!review.bestFor?.length && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base text-muted-foreground">
                          Best for
                        </span>
                        {review.bestFor.map((b) => (
                          <span
                            key={b}
                            className="rounded-lg bg-background px-2.5 py-1 text-sm font-semibold"
                          >
                            {BEST_FOR[b] ?? b}
                          </span>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {ratings.length > 0 && (
                  <div className="rounded-2xl bg-background p-5 md:p-6">
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-lg font-extrabold md:text-title">
                        Ratings at a glance
                      </h2>
                      <span className="text-sm text-muted-foreground">
                        Wi-Fi and sports are badges, not in the score
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-3">
                      {ratings.map(([key, label]) => {
                        const score = review.cruiseRating![key]!
                        return (
                          <div key={key}>
                            <div className="flex justify-between gap-2 text-sm font-bold">
                              <span>{label}</span>
                              <span>{(score / 2).toFixed(1)}</span>
                            </div>
                            <div className="mt-1.5 h-2 rounded-full bg-white">
                              <div
                                className={`h-full rounded-full ${chipColor((score / 2).toFixed(1))}`}
                                style={{ width: `${score * 10}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <JumpNav />

            <ShipSection review={review} photos={sectionPhotos('ship')} />
            <CabinSection review={review} photos={sectionPhotos('cabin')} />
            <CostSection review={review} />
            <CruiseDining review={review} />
            <ActivitiesSection
              review={review}
              photos={sectionPhotos('entertainment', 'sports-fitness')}
            />
            <PortsSection review={review} photos={sectionPhotos('ports')} />
            <VerdictSection
              review={review}
              overall={overall?.numericalRating}
            />
            <FaqSection review={review} />

            {galleryImages.length > 0 && (
              <ImageGallery
                images={galleryImages}
                isOpen={isOpen}
                openModal={openModal}
                closeModal={closeModal}
                showInlineGrid={false}
              />
            )}
          </article>
        </div>
        <Footer />
      </Layout>
    </div>
  )
}

export default function CruiseReviewPage(props: CruiseReviewPageProps) {
  if (!props.review) {
    return props.preview ? (
      <Layout preview loading={props.loading}>
        <PostTitle>Loading…</PostTitle>
      </Layout>
    ) : null
  }
  return <CruiseReviewPageContent {...props} />
}
