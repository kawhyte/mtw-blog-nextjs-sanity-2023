import {
  INSTAGRAM_POST_COUNT,
  type InstagramFeed,
  type InstagramPost,
} from 'lib/instagram'
import {
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Copy,
  Image as ImageIcon,
  Play,
} from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

const PROFILE_URL = 'https://www.instagram.com/mtwtravel/'

const KIND_ICON = {
  image: ImageIcon,
  reel: Clapperboard,
  video: Play,
  carousel: Copy,
} as const

/**
 * Tile widths as multiples of the row's height, left to right: one wide
 * tile, then each narrower until the last is a thin pill. Phones show fewer.
 */
const SHAPES = {
  wide: [1.5, 1.07, 0.7, 0.45, 0.22],
  narrow: [1.6, 0.75, 0.32],
}
const GAP = 8
/** Copies of the feed in the strip, so it can loop in both directions */
const COPIES = 3
const AUTOPLAY_MS = 5000
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/**
 * The newest posts from our Instagram as a row of rounded tiles that taper
 * from one wide tile down to a thin pill (after Behold's gallery #8). The
 * arrows, a swipe, or a slow autoplay step it along one post at a time: the
 * first tile shrinks away and the rest grow into its place. It loops. Posts
 * load in the browser from /api/instagram (cached for hours at the edge);
 * the section disappears if the feed comes back empty.
 */
export default function HomeInstagram() {
  const [posts, setPosts] = useState<InstagramPost[] | null>(null)
  const row = useRef<HTMLDivElement>(null)
  const touchX = useRef(0)
  const [rowWidth, setRowWidth] = useState(0)
  const [active, setActive] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch('/api/instagram')
      .then((res) => (res.ok ? res.json() : null))
      .then((feed: InstagramFeed | null) => {
        if (!cancelled)
          setPosts(feed?.posts?.slice(0, INSTAGRAM_POST_COUNT) ?? [])
      })
      .catch(() => {
        if (!cancelled) setPosts([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const el = row.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setRowWidth(entry.contentRect.width),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [posts])

  const count = posts?.length ?? 0
  // Start on the middle copy, so there is room to step either way
  useEffect(() => {
    if (count) setActive(count)
  }, [count])

  const step = useCallback((direction: 1 | -1) => {
    setAnimate(true)
    setActive((i) => i + direction)
  }, [])

  // Once a step leaves the middle copy, jump back to the same post in it
  // with the transition off, so the loop never runs out
  useEffect(() => {
    if (!count || (active >= count && active < 2 * count)) return
    const timer = setTimeout(() => {
      setAnimate(false)
      setActive((i) => (((i % count) + count) % count) + count)
    }, 620)
    return () => clearTimeout(timer)
  }, [active, count])

  useEffect(() => {
    if (animate) return
    const frame = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(frame)
  }, [animate])

  useEffect(() => {
    if (!count || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => step(1), AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [count, paused, step])

  if (posts && posts.length === 0) return null

  const shape = rowWidth && rowWidth < 640 ? SHAPES.narrow : SHAPES.wide
  const units = shape.reduce((sum, w) => sum + w, 0)
  // The row fills the page width exactly; the height follows from it
  const height = Math.max(
    120,
    ((rowWidth || 1100) - GAP * (shape.length - 1)) / units,
  )
  const strip = posts
    ? Array.from({ length: COPIES }, () => posts).flat()
    : Array.from({ length: shape.length }, () => null)
  const start = posts ? active : 0

  const arrowClass =
    'flex h-10 w-10 items-center justify-center rounded-full border-2 border-border-bold bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

  return (
    <section
      className="flex flex-col gap-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 className="text-title font-extrabold tracking-tight md:text-section">
            Follow along on Instagram
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            What we&apos;re eating, where we&apos;re staying and who&apos;s
            playing tonight.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-5">
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="-my-3 whitespace-nowrap py-3 text-sm font-bold text-pink-700 hover:underline"
          >
            @mtwtravel <span aria-hidden="true">↗</span>
          </a>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              aria-label="Previous Instagram post"
              className={arrowClass}
              onClick={() => step(-1)}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next Instagram post"
              className={arrowClass}
              onClick={() => step(1)}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={row}
        className="flex overflow-hidden"
        style={{ height }}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 30) step(dx < 0 ? 1 : -1)
        }}
      >
        {strip.map((post, i) => {
          const offset = i - start
          const factor = offset >= 0 ? (shape[offset] ?? 0) : 0
          const width = factor * height
          const style = {
            width,
            marginRight: width > 0 && offset < shape.length - 1 ? GAP : 0,
            borderRadius: Math.min(width / 2, height * 0.22),
            transition: animate
              ? `width 600ms ${EASE}, margin 600ms ${EASE}, border-radius 600ms ${EASE}`
              : 'none',
          }
          const tileClass =
            'group relative block h-full shrink-0 overflow-hidden bg-muted'
          if (!post) {
            return (
              <div
                key={i}
                aria-hidden="true"
                className={`${tileClass} animate-pulse`}
                style={style}
              />
            )
          }
          const Icon = KIND_ICON[post.kind]
          // Only tiles on screen are in the tab order and read out
          const onScreen = width > 0
          return (
            <a
              key={`${post.id}-${i}`}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={onScreen ? 0 : -1}
              aria-hidden={onScreen ? undefined : true}
              aria-label={
                post.caption
                  ? `On Instagram: ${post.caption.slice(0, 120)}`
                  : 'Open this post on Instagram'
              }
              className={`${tileClass} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary`}
              style={style}
            >
              <Image
                src={offset === 0 ? post.imageLarge : post.image}
                alt=""
                fill
                unoptimized
                sizes={`${Math.round(height * 1.5)}px`}
                className="object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-white/0 text-white opacity-0 transition duration-200 group-hover:bg-white/35 group-hover:opacity-100 group-focus-visible:bg-white/35 group-focus-visible:opacity-100">
                <Icon className="h-6 w-6 drop-shadow" aria-hidden="true" />
              </span>
            </a>
          )
        })}
      </div>
    </section>
  )
}
