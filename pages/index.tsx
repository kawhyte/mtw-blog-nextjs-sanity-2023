import IndexPage, { type IndexPageProps } from 'components/IndexPage'
import PreviewIndexPage from 'components/PreviewIndexPage'
import {
  freshFromTheRoad,
  pickHeroArenas,
  questProgress,
  rankArenas,
  toHomeArena,
  toHomeGear,
  topArenas,
  toSeats,
} from 'lib/homeData'
import { topFavourites } from 'lib/reviewListing'
import {
  getArenasToGo,
  getCruiseListing,
  getFoodListing,
  getGuideListing,
  getHotelListing,
  getSettings,
  getTravelEssentialPosts,
  getVisitedArenaCards,
} from 'lib/sanity.client'
import PreviewProvider from 'lib/sanity.preview'
import {
  DEFAULT_CHANNEL_ID,
  fetchChannelVideos,
  fetchPlaylistVideos,
} from 'lib/youtube'
import { GetStaticProps } from 'next'

interface PageProps extends IndexPageProps {
  preview: boolean
  token: string | null
}

interface Query {
  [key: string]: string
}

interface PreviewData {
  token?: string
}

export default function Page({ preview, token, ...props }: PageProps) {
  if (preview) {
    return (
      <PreviewProvider token={token}>
        <PreviewIndexPage {...props} />
      </PreviewProvider>
    )
  }

  return <IndexPage {...props} />
}

export const getStaticProps: GetStaticProps<
  PageProps,
  Query,
  PreviewData
> = async (ctx) => {
  const { preview = false, previewData = {} } = ctx

  const [
    settings,
    arenaCards,
    arenasToGo,
    hotels,
    food,
    guides,
    cruises,
    gear,
    youtube,
  ] = await Promise.all([
    getSettings(),
    getVisitedArenaCards(),
    getArenasToGo(),
    getHotelListing(),
    getFoodListing(),
    getGuideListing(),
    getCruiseListing(),
    getTravelEssentialPosts(),
    fetchChannelVideos(process.env.YOUTUBE_CHANNEL_ID || DEFAULT_CHANNEL_ID),
  ])

  // Long videos come from the channel; the old curated playlist is the backup
  const youtubeVideos =
    youtube.videos.length > 0
      ? youtube.videos
      : await fetchPlaylistVideos(process.env.YOUTUBE_PLAYLIST_ID ?? '')

  const arenas = arenaCards.map(toHomeArena)
  const rankedArenas = rankArenas(arenaCards)

  return {
    props: {
      settings,
      heroArenas: pickHeroArenas(arenas),
      heroSeats: toSeats(rankedArenas),
      quest: questProgress(arenas.length, arenasToGo),
      latestArenas: arenas.slice(0, 8),
      counts: {
        arenas: arenas.length,
        hotels: hotels.length,
        food: food.length,
        guides: guides.length,
        cruises: cruises.length,
        gear: gear.length,
      },
      fresh: freshFromTheRoad(hotels, food, guides, cruises),
      favouriteArenas: topArenas(rankedArenas),
      favouriteHotels: topFavourites(hotels),
      favouriteFood: topFavourites(food),
      gear: toHomeGear(gear),
      youtubeVideos,
      youtubeShorts: youtube.shorts,
      showInstagram: Boolean(process.env.INSTAGRAM_FEED_URL),
      preview,
      token: previewData.token ?? null,
    },
    // Also re-picks the random hero arenas and picks up new YouTube uploads
    // about once a minute
    revalidate: 60,
  }
}
