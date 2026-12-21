import {
  INSTAGRAM_POST_COUNT,
  type InstagramFeed,
  type InstagramPost,
} from 'lib/instagram'
import { Clapperboard, Copy, Play } from 'lucide-react'
import Image from 'next/image'
import { type CSSProperties, useEffect, useState } from 'react'

const PROFILE_URL = 'https://www.instagram.com/mtwtravel/'

const KIND_ICON = {
  reel: { icon: Clapperboard, label: 'Reel' },
  video: { icon: Play, label: 'Video' },
  carousel: { icon: Copy, label: 'Several photos' },
} as const

/** [row, column, size] of each square tile on a grid of square cells */
type Slot = [number, number, number]

interface Collage {
  cols: number
  rows: number
  /** Tile n shows post n; the newest post is the big tile */
  slots: Slot[]
}

/** 6 posts spread across the full width */
const SIX: Collage = {
  cols: 24,
  rows: 13,
  slots: [
    [1, 8, 9],
    [2, 3, 5],
    [1, 18, 4],
    [5, 18, 7],
    [8, 2, 5],
    [10, 11, 4],
  ],
}

/** Tablets: 8 posts */
const EIGHT: Collage = {
  cols: 16,
  rows: 12,
  slots: [
    [1, 5, 7],
    [2, 1, 4],
    [1, 12, 4],
    [5, 12, 5],
    [7, 1, 4],
    [9, 6, 4],
    [10, 10, 2],
    [10, 13, 3],
  ],
}

/** Wide screens: 12 posts packed edge to edge */
const TWELVE: Collage = {
  cols: 24,
  rows: 14,
  slots: [
    [1, 9, 8],
    [3, 5, 4],
    [1, 1, 3],
    [5, 1, 4],
    [9, 4, 5],
    [10, 1, 3],
    [10, 9, 4],
    [9, 13, 5],
    [2, 17, 4],
    [1, 21, 4],
    [6, 18, 5],
    [11, 19, 4],
  ],
}

/** The largest collage the feed has enough posts for */
const pick = (count: number, full: Collage) =>
  count >= full.slots.length ? full : SIX

/**
 * Each tile's gentle drift: [x px, y px, degrees, seconds]. Different
 * directions and lengths, so the tiles never move in step.
 */
const FLOAT: [number, number, number, number][] = [
  [0, -5, 0.3, 8],
  [3, -6, -0.6, 6.5],
  [-3, -5, 0.6, 7.5],
  [2, 6, -0.4, 7],
  [-2, -6, 0.5, 6],
  [3, 5, -0.5, 8.5],
  [-3, -4, 0.4, 7.2],
  [2, -6, -0.5, 6.8],
  [-2, 5, 0.6, 7.8],
  [3, -5, -0.3, 6.2],
  [-3, 6, 0.5, 8.2],
  [2, -5, -0.6, 7.4],
]

const area = (slot?: Slot) =>
  slot ? `${slot[0]} / ${slot[1]} / span ${slot[2]} / span ${slot[2]}` : 'auto'

const TILE =
  'ig-float group relative block aspect-square overflow-hidden rounded-2xl bg-muted shadow-sm md:aspect-auto md:rounded-3xl md:transition-transform md:duration-300 md:hover:z-10 md:hover:-translate-y-1.5 md:hover:rotate-1 md:hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary md:[grid-area:var(--md)] lg:[grid-area:var(--lg)]'

function tileProps(index: number, md: Collage, lg: Collage) {
  const mdSlot = md.slots[index]
  const lgSlot = lg.slots[index]
  return {
    className: [
      TILE,
      // Phones: a 3-column mosaic of the first 6, newest as a 2 x 2 block
      index === 0 ? 'col-span-2 row-span-2' : '',
      index >= 6 ? 'hidden' : '',
      mdSlot ? 'md:block' : 'md:hidden',
      lgSlot ? 'lg:block' : 'lg:hidden',
    ].join(' '),
    style: {
      '--md': area(mdSlot),
      '--lg': area(lgSlot),
      '--float-x': `${FLOAT[index][0]}px`,
      '--float-y': `${FLOAT[index][1]}px`,
      '--float-rotate': `${FLOAT[index][2]}deg`,
      '--float-duration': `${FLOAT[index][3]}s`,
      // Start part-way through, so the tiles are already out of step on load
      '--float-delay': `-${(index * 1.7) % FLOAT[index][3]}s`,
    } as CSSProperties,
  }
}

function PostTile({
  post,
  index,
  md,
  lg,
}: {
  post: InstagramPost
  index: number
  md: Collage
  lg: Collage
}) {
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
      {...tileProps(index, md, lg)}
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

const gridVars = (prefix: 'md' | 'lg', collage: Collage) => ({
  [`--${prefix}-cols`]: collage.cols,
  [`--${prefix}-rows`]: collage.rows,
  [`--${prefix}-ratio`]: `${collage.cols} / ${collage.rows}`,
})

/**
 * The newest posts from our Instagram as a scattered collage that fills the
 * page width: 6 on phones, up to 8 on tablets and 12 on wide screens, as
 * many as the feed sends (with 6, the 6-tile collage is stretched across).
 * Loaded in the browser from /api/instagram (cached for hours at the edge);
 * the section disappears if the feed comes back empty.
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

  const shown = (posts ?? []).slice(0, INSTAGRAM_POST_COUNT)
  const md = pick(posts ? shown.length : 6, EIGHT)
  const lg = pick(posts ? shown.length : 6, TWELVE)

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

      <div
        style={
          { ...gridVars('md', md), ...gridVars('lg', lg) } as CSSProperties
        }
        className="grid grid-cols-3 gap-2 sm:gap-3 md:aspect-[var(--md-ratio)] md:[grid-template-columns:repeat(var(--md-cols),minmax(0,1fr))] md:[grid-template-rows:repeat(var(--md-rows),minmax(0,1fr))] lg:aspect-[var(--lg-ratio)] lg:gap-4 lg:[grid-template-columns:repeat(var(--lg-cols),minmax(0,1fr))] lg:[grid-template-rows:repeat(var(--lg-rows),minmax(0,1fr))]"
      >
        {posts
          ? shown.map((post, i) => (
              <PostTile key={post.id} post={post} index={i} md={md} lg={lg} />
            ))
          : SIX.slots.map((_, i) => (
              <div
                key={i}
                aria-hidden="true"
                {...tileProps(i, md, lg)}
                className={`${tileProps(i, md, lg).className} animate-pulse`}
              />
            ))}
      </div>
    </section>
  )
}
