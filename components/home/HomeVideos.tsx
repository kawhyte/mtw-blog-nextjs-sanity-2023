import SwipeRow from 'components/listing/SwipeRow'
import type { Settings } from 'lib/sanity.queries'
import type { YoutubeVideo } from 'lib/youtube'
import { Play } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'

const CHANNEL_URL = 'https://www.youtube.com/@mtwtravel'

// Shown when the YouTube feed can't be reached at build time
const FALLBACK_VIDEOS: Pick<YoutubeVideo, 'id' | 'title'>[] = [
  { id: 'ylK35CxiGtU', title: 'Walking Tour Highlight' },
  { id: '2lOgqf0MDIQ', title: 'Trip Highlights' },
  { id: 'U1zTABvzInk', title: 'Travel Video' },
]

const youtubeId = (url: string) =>
  url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([^&?\s]+)/,
  )?.[1] ?? ''

/** Thumbnail first; the YouTube player only loads after a tap on play */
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
  const [playing, setPlaying] = useState(false)

  return (
    <div
      className={`flex shrink-0 snap-start flex-col gap-3 ${
        vertical
          ? 'w-[42vw] max-w-[200px] sm:w-[180px] md:w-[calc((100%-3.75rem)/4)] md:max-w-none lg:w-[calc((100%-6.25rem)/6)]'
          : 'w-[78vw] max-w-[300px] sm:w-[340px] sm:max-w-none md:w-[calc((100%-2.5rem)/3)]'
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-2xl border-[3px] border-border-bold bg-black ${
          vertical ? 'aspect-[9/16]' : 'aspect-video'
        }`}
      >
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${title}`}
            className="group absolute inset-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
          >
            {/* hqdefault is 4:3 with the Short centred, so a centre crop fills 9:16 */}
            <Image
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              fill
              unoptimized
              sizes={vertical ? '200px' : '400px'}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute left-1/2 top-1/2 flex h-13 w-13 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-md transition-transform group-hover:scale-110">
              <Play
                className="h-5 w-5 translate-x-px fill-primary text-primary"
                aria-hidden="true"
              />
            </span>
          </button>
        )}
      </div>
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
  const pinnedId = featuredVideo?.url ? youtubeId(featuredVideo.url) : ''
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
