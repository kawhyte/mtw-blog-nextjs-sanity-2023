import Layout from 'components/BlogLayout'
import HomeAboutGear from 'components/home/HomeAboutGear'
import HomeFavourites from 'components/home/HomeFavourites'
import HomeHero from 'components/home/HomeHero'
import HomeInstagram from 'components/home/HomeInstagram'
import HomeQuickLinks, { type HomeCounts } from 'components/home/HomeQuickLinks'
import HomeVideos from 'components/home/HomeVideos'
import IndexPageHead from 'components/IndexPageHead'
import ListingCard, { monthFormatter } from 'components/listing/ListingCard'
import SwipeRow from 'components/listing/SwipeRow'
import type {
  FreshItem,
  HomeArena,
  HomeGear,
  HomeQuest,
  RankedArena,
} from 'lib/homeData'
import type { ListingItem } from 'lib/reviewListing'
import type { Settings } from 'lib/sanity.queries'
import type { YoutubeVideo } from 'lib/youtube'
import Head from 'next/head'

import { CMS_NAME } from '../lib/constants'
import BlogHeader from './BlogHeader'
import Footer from './Footer'

export interface IndexPageProps {
  preview?: boolean
  loading?: boolean
  settings: Settings
  heroArenas?: HomeArena[]
  /** Left out when the arenas still to go couldn't be loaded */
  quest?: HomeQuest | null
  latestArenas?: HomeArena[]
  counts?: HomeCounts
  fresh?: FreshItem[]
  favouriteArenas?: RankedArena[]
  favouriteHotels?: ListingItem[]
  favouriteFood?: ListingItem[]
  gear?: HomeGear[]
  youtubeVideos?: YoutubeVideo[]
  youtubeShorts?: YoutubeVideo[]
  /** INSTAGRAM_FEED_URL is set, so the Instagram row loads */
  showInstagram?: boolean
}

const NO_COUNTS: HomeCounts = {
  arenas: 0,
  hotels: 0,
  food: 0,
  guides: 0,
  cruises: 0,
  gear: 0,
}

const FRESH: Record<FreshItem['kind'], { label: string; path: string }> = {
  hotel: { label: 'Hotel', path: '/hotel' },
  food: { label: 'Food', path: '/food' },
  guide: { label: 'Guide', path: '/guide' },
  cruise: { label: 'Cruise', path: '/cruise' },
}

const month = (date: string | null) =>
  date ? monthFormatter.format(new Date(date)) : null

export default function IndexPage({
  preview,
  loading,
  settings,
  heroArenas = [],
  quest,
  latestArenas = [],
  counts = NO_COUNTS,
  fresh = [],
  favouriteArenas = [],
  favouriteHotels = [],
  favouriteFood = [],
  gear = [],
  youtubeVideos = [],
  youtubeShorts = [],
  showInstagram = false,
}: IndexPageProps) {
  const hasFavourites =
    favouriteArenas.length + favouriteHotels.length + favouriteFood.length > 0

  return (
    <>
      <IndexPageHead settings={settings} />

      <Layout preview={preview} loading={loading}>
        <Head>
          <title>{CMS_NAME}</title>
        </Head>

        <BlogHeader level={1} />
        <div className="theme-pastel bg-background text-foreground">
          <HomeHero arenas={heroArenas} quest={quest} />
          <div className="container mx-auto max-w-7xl px-4 md:px-6 py-7 md:py-10">
            <HomeQuickLinks counts={counts} />
          </div>
        </div>

        {/* White from here down, so the rankings don't read as part of the hero */}
        <div className="theme-pastel bg-white text-foreground">
          <div className="container mx-auto flex max-w-7xl flex-col gap-12 px-4 pt-12 md:gap-16 md:px-6 md:pt-16">
            {hasFavourites && (
              <HomeFavourites
                arenas={favouriteArenas}
                hotels={favouriteHotels}
                food={favouriteFood}
              />
            )}

            {latestArenas.length > 0 && (
              <SwipeRow
                roomy
                pastel
                title="Latest arena visits"
                subtitle="Our newest reviews from the quest."
                linkLabel={`All ${counts.arenas} arenas`}
                shortLinkLabel={`All ${counts.arenas}`}
                linkHref="/arenas"
              >
                {latestArenas.map((arena) => (
                  <ListingCard
                    key={arena._id}
                    item={arena}
                    href={`/arena/${arena.slug}`}
                    meta={[arena.location, month(arena.date)]
                      .filter(Boolean)
                      .join(' · ')}
                    showMonth={false}
                    inRow
                    roomy
                    pastel
                  />
                ))}
              </SwipeRow>
            )}

            {fresh.length > 0 && (
              <SwipeRow
                roomy
                pastel
                id="fresh"
                title="Fresh from the road"
                subtitle="New hotel, food, cruise and guide posts."
              >
                {fresh.map(({ kind, item, readMinutes }) => (
                  <ListingCard
                    key={item._id}
                    item={item}
                    href={`${FRESH[kind].path}/${item.slug}`}
                    meta={[FRESH[kind].label, item.location]
                      .filter(Boolean)
                      .join(' · ')}
                    detail={
                      kind === 'guide'
                        ? [`${readMinutes} min read`, month(item.date)]
                            .filter(Boolean)
                            .join(' · ')
                        : undefined
                    }
                    inRow
                    roomy
                    pastel
                  />
                ))}
              </SwipeRow>
            )}

            <HomeAboutGear
              gear={gear}
              gearCount={counts.gear}
              stats={
                counts.arenas > 0
                  ? {
                      arenasVisited: quest?.visited ?? counts.arenas,
                      arenasTotal: quest?.total ?? counts.arenas,
                      hotels: counts.hotels,
                      food: counts.food,
                      cruises: counts.cruises,
                    }
                  : undefined
              }
            />

            <HomeVideos
              videos={youtubeVideos}
              shorts={youtubeShorts}
              featuredVideo={settings?.featuredVideo}
            />

            {showInstagram && <HomeInstagram />}
          </div>
        </div>
      </Layout>
      <Footer />
    </>
  )
}
