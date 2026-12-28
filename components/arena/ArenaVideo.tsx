import SanityImage from 'components/SanityImage'
import YoutubePlayer, { PlayBadge } from 'components/YoutubePlayer'
import { parseYoutubeUrl } from 'lib/youtubeEmbed'
import { Instagram } from 'lucide-react'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://meetthewhytes.com'

const frame =
  'group relative block aspect-video w-full overflow-hidden rounded-2xl bg-black'

/**
 * "Watch our visit": a photo card instead of a heavy embed. YouTube plays in
 * place after a tap; Instagram opens in a new tab (its embed script often
 * rendered as a big empty box).
 */
export default function ArenaVideo({
  url,
  poster,
  arenaName,
  description,
  date,
}: {
  url: string
  /** Shown behind the play button for Instagram videos */
  poster?: any
  arenaName: string
  description: string
  date?: string
}) {
  const { id, isShort } = parseYoutubeUrl(url)
  const isInstagram = url.includes('instagram.com')
  if (!id && !isInstagram) return null

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-title font-extrabold tracking-tight sm:text-title">
        Watch our visit
      </h2>

      {id ? (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'VideoObject',
                name: `Our visit to ${arenaName}`,
                description,
                thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
                uploadDate: date || new Date().toISOString(),
                contentUrl: url,
                embedUrl: `https://www.youtube.com/embed/${id}`,
                publisher: {
                  '@type': 'Organization',
                  name: 'Meet the Whytes',
                  url: SITE_URL,
                },
              }),
            }}
          />
          <YoutubePlayer
            id={id}
            title={`Our visit to ${arenaName}`}
            vertical={isShort}
            className={isShort ? 'max-w-[315px]' : ''}
          />
        </>
      ) : (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={frame}
        >
          {poster?.asset && (
            <SanityImage
              image={poster}
              width={1200}
              height={675}
              alt=""
              sizes="(min-width: 1280px) 860px, 100vw"
              className="h-full w-full object-cover brightness-75"
            />
          )}
          <PlayBadge />
          <span className="absolute bottom-3.5 left-4 inline-flex items-center gap-2 text-base font-extrabold text-white drop-shadow">
            <Instagram className="h-5 w-5" aria-hidden="true" />
            Watch on Instagram ↗
          </span>
        </a>
      )}
    </section>
  )
}
