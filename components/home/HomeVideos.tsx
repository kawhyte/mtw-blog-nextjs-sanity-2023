import SwipeRow from 'components/listing/SwipeRow'
import YoutubePlayer from 'components/YoutubePlayer'
import type { Settings } from 'lib/sanity.queries'
import type { YoutubeVideo } from 'lib/youtube'
import { parseYoutubeUrl } from 'lib/youtubeEmbed'

const CHANNEL_URL = 'https://www.youtube.com/@mtwtravel'

// Shown when the YouTube feed can't be reached at build time
const FALLBACK_VIDEOS: Pick<YoutubeVideo, 'id' | 'title'>[] = [
  { id: 'ylK35CxiGtU', title: 'Walking Tour Highlight' },
  { id: '2lOgqf0MDIQ', title: 'Trip Highlights' },
  { id: 'U1zTABvzInk', title: 'Travel Video' },
]

function VideoCard({
  id,
  title,
  vertical = false,
}: {
  id: string
  title: string
  /** A Short: tall 9:16 card, about six across on desktop */
  vertical?: boolean
}) {
  return (
    <div
      className={`flex shrink-0 snap-start flex-col gap-3 ${
        vertical
          ? 'w-[42vw] max-w-[200px] sm:w-[180px] md:w-[calc((100%-3.75rem)/4)] md:max-w-none lg:w-[calc((100%-6.25rem)/6)]'
          : 'w-[78vw] max-w-[300px] sm:w-[340px] sm:max-w-none md:w-[calc((100%-2.5rem)/3)]'
      }`}
    >
      <YoutubePlayer id={id} title={title} vertical={vertical} small />
      <span
        className={`line-clamp-2 font-bold ${vertical ? 'text-sm' : 'text-base'}`}
      >
        {title}
      </span>
    </div>
  )
}

/**
 * Long videos (the pinned one from Settings first), then the newest Shorts. Both
 * come from the channel's own feeds, so new uploads show up on their own.
 */
export default function HomeVideos({
  videos,
  shorts = [],
  featuredVideo,
}: {
  videos: YoutubeVideo[]
  shorts?: YoutubeVideo[]
  featuredVideo?: Settings['featuredVideo']
}) {
  const list: Pick<YoutubeVideo, 'id' | 'title'>[] =
    videos.length > 0 ? videos : FALLBACK_VIDEOS
  const pinnedId = featuredVideo?.url
    ? (parseYoutubeUrl(featuredVideo.url).id ?? '')
    : ''
  const shown = (
    pinnedId
      ? [
          { id: pinnedId, title: featuredVideo?.title ?? '' },
          ...list.filter((video) => video.id !== pinnedId),
        ]
      : list
  ).slice(0, 6)

  return (
    <>
      <SwipeRow
        roomy
        pastel
        title="Watch us on YouTube"
        subtitle="Walking tours, arena visits and trip highlights."
        linkLabel="Our channel"
        shortLinkLabel="Channel"
        linkHref={CHANNEL_URL}
        linkExternal
      >
        {shown.map((video) => (
          <VideoCard key={video.id} id={video.id} title={video.title} />
        ))}
      </SwipeRow>
      {shorts.length > 0 && (
        <SwipeRow
          roomy
          pastel
          title="Latest Shorts"
          subtitle="Quick looks at arenas, food and hotels."
          linkLabel="All Shorts"
          shortLinkLabel="Shorts"
          linkHref={`${CHANNEL_URL}/shorts`}
          linkExternal
        >
          {shorts.map((video) => (
            <VideoCard
              key={video.id}
              id={video.id}
              title={video.title}
              vertical
            />
          ))}
        </SwipeRow>
      )}
    </>
  )
}
