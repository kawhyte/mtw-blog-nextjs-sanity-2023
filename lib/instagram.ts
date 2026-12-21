/**
 * Latest Instagram posts for the homepage.
 *
 * The posts come from a Behold JSON feed (https://behold.so). Behold holds the
 * Instagram connection and refreshes its access token on its own, so nothing
 * here expires. Set INSTAGRAM_FEED_URL to the feed's URL, e.g.
 * https://feeds.behold.so/abc123. Without it, the section is left out.
 */

export interface InstagramPost {
  id: string
  permalink: string
  /** Square-ish image to show (the cover frame for reels and videos) */
  image: string
  /** Bigger copy for the collage's main tile */
  imageLarge: string
  caption: string
  kind: 'image' | 'video' | 'reel' | 'carousel'
}

export interface InstagramFeed {
  username: string
  posts: InstagramPost[]
}

/** Most posts the collage uses (12 on wide screens; Behold free sends 6) */
export const INSTAGRAM_POST_COUNT = 12

interface BeholdSize {
  mediaUrl?: string
}

interface BeholdPost {
  id: string
  permalink: string
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  isReel?: boolean
  mediaUrl?: string | null
  thumbnailUrl?: string
  prunedCaption?: string
  caption?: string
  altText?: string
  sizes?: { small?: BeholdSize; medium?: BeholdSize; large?: BeholdSize }
}

function toPost(post: BeholdPost): InstagramPost | null {
  const image =
    post.sizes?.medium?.mediaUrl ??
    post.sizes?.small?.mediaUrl ??
    post.thumbnailUrl ??
    (post.mediaType === 'VIDEO' ? undefined : post.mediaUrl) ??
    ''
  if (!image || !post.permalink) return null

  const kind =
    post.mediaType === 'CAROUSEL_ALBUM'
      ? 'carousel'
      : post.mediaType === 'VIDEO'
        ? post.isReel || post.permalink.includes('/reel/')
          ? 'reel'
          : 'video'
        : 'image'

  return {
    id: post.id,
    permalink: post.permalink,
    image,
    imageLarge: post.sizes?.large?.mediaUrl ?? image,
    caption: (post.altText || post.prunedCaption || post.caption || '').trim(),
    kind,
  }
}

/** The newest posts, or null when the feed isn't set up or can't be reached */
export async function fetchInstagramFeed(
  feedUrl = process.env.INSTAGRAM_FEED_URL,
): Promise<InstagramFeed | null> {
  if (!feedUrl) return null
  try {
    const res = await fetch(feedUrl)
    if (!res.ok) {
      console.error(`Instagram feed error: ${res.status} ${res.statusText}`)
      return null
    }
    const data = (await res.json()) as {
      username?: string
      posts?: BeholdPost[]
    }
    const posts = (data.posts ?? [])
      .map(toPost)
      .filter((post): post is InstagramPost => post !== null)
      .slice(0, INSTAGRAM_POST_COUNT)
    if (posts.length === 0) return null
    return { username: data.username ?? '', posts }
  } catch (error) {
    console.error('Error fetching the Instagram feed:', error)
    return null
  }
}
