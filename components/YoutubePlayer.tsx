import { HOVER_ZOOM } from 'components/PreviewImage'
import { Play } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'

/** The site's one play button. Its parent needs `group relative`. */
export function PlayBadge() {
  return (
    <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-md transition-transform group-hover:scale-110">
      <Play
        className="h-5.5 w-5.5 translate-x-px fill-primary text-primary"
        aria-hidden="true"
      />
    </span>
  )
}

/**
 * A YouTube video as a thumbnail with our own play button; YouTube's player
 * only loads after a tap. Use this instead of a bare iframe, which shows
 * YouTube's red button.
 */
export default function YoutubePlayer({
  id,
  title,
  vertical = false,
  small = false,
  className = '',
}: {
  id: string
  title: string
  /** A Short: tall 9:16 instead of 16:9 */
  vertical?: boolean
  /** Small cards: skip the large thumbnail */
  small?: boolean
  className?: string
}) {
  const [playing, setPlaying] = useState(false)
  const [large, setLarge] = useState(!small)
  // hqdefault exists for every video. It is 4:3 with black bars that the crop
  // hides; the large ones are missing for some videos.
  const thumbnail = !large
    ? 'hqdefault'
    : vertical
      ? 'oardefault'
      : 'maxresdefault'

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-black ${
        vertical ? 'aspect-[9/16]' : 'aspect-video'
      } ${className}`}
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
          className="group absolute inset-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary"
        >
          <Image
            src={`https://i.ytimg.com/vi/${id}/${thumbnail}.jpg`}
            alt=""
            fill
            unoptimized
            // YouTube answers a missing size with a 120px grey picture
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth <= 120) setLarge(false)
            }}
            onError={() => setLarge(false)}
            // p-0!: guide text adds padding to every image inside it
            className={`object-cover p-0! ${HOVER_ZOOM}`}
          />
          <PlayBadge />
        </button>
      )}
    </div>
  )
}
