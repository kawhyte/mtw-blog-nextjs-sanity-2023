import {
  INSTAGRAM_POST_COUNT,
  type InstagramFeed,
  type InstagramPost,
} from 'lib/instagram'
import { Clapperboard, Copy, Play } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'

const PROFILE_URL = 'https://www.instagram.com/mtwtravel/'

const KIND_ICON = {
  reel: { icon: Clapperboard, label: 'Reel' },
  video: { icon: Play, label: 'Video' },
  carousel: { icon: Copy, label: 'Several photos' },
} as const

/**
 * Where each of the 6 tiles sits in the scattered collage (md and up), as
 * percentages of a 1038 x 740 box. The newest post is the big centre tile.
 * On phones the tiles fall back to a simple mosaic grid instead.
 */
const COLLAGE = [
  // 1 big centre
  'md:left-[24.5%] md:top-0 md:w-[42.8%]',
  // 2 small top right
  'md:left-[69.4%] md:top-[11.4%] md:w-[19.3%]',
  // 3 large bottom right
  'md:left-[69.4%] md:top-[41.4%] md:w-[30.6%]',
  // 4 medium bottom centre
  'md:left-[47%] md:top-[63%] md:w-[20.2%]',
  // 5 medium bottom left
  'md:left-[18.3%] md:top-[63%] md:w-[26.6%]',
  // 6 small left
  'md:left-0 md:top-[28.6%] md:w-[22.4%]',
]

/** Phone mosaic: the newest post takes a 2 x 2 block, the rest fill around it */
const MOBILE = ['col-span-2 row-span-2', '', '', '', '', '']

const TILE =
  'group relative block aspect-square overflow-hidden rounded-2xl bg-muted shadow-sm md:absolute md:rounded-[28px] md:transition-transform md:duration-300 md:hover:z-10 md:hover:-translate-y-1 md:hover:rotate-1 md:hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary'

function PostTile({ post, index }: { post: InstagramPost; index: number }) {
  const badge = post.kind === 'image' ? null : KIND_ICON[post.kind]
  const big = index === 0
  return (
    <a
      href={post.permalink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        post.caption
          ? `On Instagram: ${post.caption.slice(0, 120)}`
          : 'Open this post on Instagram'
      }
      className={`${TILE} ${MOBILE[index]} ${COLLAGE[index]}`}
    >
      <Image
        src={big ? post.imageLarge : post.image}
        alt=""
        fill
        unoptimized
        sizes={big ? '450px' : '320px'}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {badge && (
        <span className="absolute right-3 top-3 rounded-full bg-black/55 p-1.5 text-white">
          <badge.icon className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{badge.label}</span>
        </span>
      )}
      {post.caption && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 line-clamp-3 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10 text-xs font-semibold text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {post.caption}
        </span>
      )}
    </a>
  )
}

/**
 * The newest posts from our Instagram as a scattered collage, loaded in the
 * browser from /api/instagram (cached for hours at the edge). Placeholder
 * tiles hold the space while it loads; the section disappears if the feed
 * comes back empty.
 */
export default function HomeInstagram() {
  const [posts, setPosts] = useState<InstagramPost[] | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/instagram')
      .then((res) => (res.ok ? res.json() : null))
      .then((feed: InstagramFeed | null) => {
        if (!cancelled) setPosts(feed?.posts ?? [])
      })
      .catch(() => {
        if (!cancelled) setPosts([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (posts && posts.length === 0) return null

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-title font-extrabold tracking-tight">
            Follow along on Instagram
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            What we&apos;re eating, where we&apos;re staying and who&apos;s
            playing tonight.
          </p>
        </div>
        <a
          href={PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="-my-3 shrink-0 whitespace-nowrap py-3 text-sm font-bold text-pink-700 hover:underline"
        >
          <span className="sm:hidden">Follow</span>
          <span className="hidden sm:inline">@mtwtravel</span>{' '}
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:relative md:mx-auto md:block md:aspect-[1038/740] md:w-full md:max-w-4xl">
        {posts
          ? posts
              .slice(0, INSTAGRAM_POST_COUNT)
              .map((post, i) => (
                <PostTile key={post.id} post={post} index={i} />
              ))
          : COLLAGE.map((place, i) => (
              <div
                key={i}
                aria-hidden="true"
                className={`aspect-square animate-pulse rounded-2xl bg-muted md:absolute md:rounded-[28px] ${MOBILE[i]} ${place}`}
              />
            ))}
      </div>
    </section>
  )
}
