import SwipeRow from 'components/listing/SwipeRow'
import {
  INSTAGRAM_POST_COUNT,
  type InstagramFeed,
  type InstagramPost,
} from 'lib/instagram'
import { Clapperboard, Copy, Play } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'

const PROFILE_URL = 'https://www.instagram.com/mtwtravel/'

const CARD_WIDTH =
  'w-[42vw] max-w-[200px] sm:w-[180px] md:w-[calc((100%-3.75rem)/4)] md:max-w-none lg:w-[calc((100%-6.25rem)/6)]'

const KIND_ICON = {
  reel: { icon: Clapperboard, label: 'Reel' },
  video: { icon: Play, label: 'Video' },
  carousel: { icon: Copy, label: 'Several photos' },
} as const

function PostCard({ post }: { post: InstagramPost }) {
  const badge = post.kind === 'image' ? null : KIND_ICON[post.kind]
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
      className={`group relative block aspect-square shrink-0 snap-start overflow-hidden rounded-2xl border-[3px] border-border-bold bg-muted focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${CARD_WIDTH}`}
    >
      <Image
        src={post.image}
        alt=""
        fill
        unoptimized
        sizes="200px"
        className="object-cover transition-transform duration-300 group-hover:scale-105"
      />
      {badge && (
        <span className="absolute right-2 top-2 rounded-full bg-black/55 p-1.5 text-white">
          <badge.icon className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{badge.label}</span>
        </span>
      )}
      {post.caption && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 line-clamp-3 bg-gradient-to-t from-black/80 to-transparent p-3 pt-8 text-xs font-semibold text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {post.caption}
        </span>
      )}
    </a>
  )
}

/**
 * The newest posts from our Instagram, loaded in the browser from
 * /api/instagram (cached for hours at the edge). Placeholder tiles hold the
 * space while it loads; the row disappears if the feed comes back empty.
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
    <SwipeRow
      title="Follow along on Instagram"
      subtitle="What we're eating, where we're staying and who's playing tonight."
      linkLabel="@mtwtravel"
      shortLinkLabel="Follow"
      linkHref={PROFILE_URL}
      linkExternal
    >
      {posts
        ? posts.map((post) => <PostCard key={post.id} post={post} />)
        : Array.from({ length: INSTAGRAM_POST_COUNT }, (_, i) => (
            <div
              key={i}
              aria-hidden="true"
              className={`aspect-square shrink-0 animate-pulse rounded-2xl border-[3px] border-border-bold bg-muted ${CARD_WIDTH}`}
            />
          ))}
    </SwipeRow>
  )
}
