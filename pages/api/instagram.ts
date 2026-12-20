import { fetchInstagramFeed } from 'lib/instagram'
import type { NextApiRequest, NextApiResponse } from 'next'

/**
 * The homepage's Instagram row, cached at Vercel's edge for 6 hours. Visitors
 * hit the cache, not Behold, so the feed stays well inside Behold's monthly
 * view limit. Behold itself only picks up new posts once a day on the free
 * plan, so a shorter cache wouldn't show anything sooner.
 */
export default async function handler(
  _req: NextApiRequest,
  res: NextApiResponse,
) {
  const feed = await fetchInstagramFeed()
  res.setHeader(
    'Cache-Control',
    feed
      ? 'public, s-maxage=21600, stale-while-revalidate=86400'
      : // Try again soon when the feed is missing or down
        'public, s-maxage=300, stale-while-revalidate=600',
  )
  res.status(200).json(feed ?? { username: '', posts: [] })
}
