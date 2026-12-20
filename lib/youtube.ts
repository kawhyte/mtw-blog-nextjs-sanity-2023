export interface YoutubeVideo {
  id: string
  title: string
  url: string
  thumbnail: string
  publishedAt: string
  description: string
}

/** Meet The Whytes channel; YOUTUBE_CHANNEL_ID overrides it */
export const DEFAULT_CHANNEL_ID = 'UC519Rsb02cRpbzDNLMWflVA'

const FEED_URL = 'https://www.youtube.com/feeds/videos.xml'

function extractTag(xml: string, tag: string): string {
  const match = xml.match(
    new RegExp(
      `<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>|<${tag}[^>]*>([\\s\\S]*?)</${tag}>`,
    ),
  )
  if (!match) return ''
  return decodeEntities((match[1] ?? match[2] ?? '').trim())
}

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function parseEntries(xml: string): string[] {
  const entries: string[] = []
  let start = 0
  while (true) {
    const open = xml.indexOf('<entry>', start)
    if (open === -1) break
    const close = xml.indexOf('</entry>', open)
    if (close === -1) break
    entries.push(xml.slice(open, close + 8))
    start = close + 8
  }
  return entries
}

/** One YouTube RSS feed (newest first, at most 15 entries); [] on any failure */
async function fetchFeed(query: string): Promise<YoutubeVideo[]> {
  try {
    const res = await fetch(`${FEED_URL}?${query}`)
    if (!res.ok) return []

    return parseEntries(await res.text())
      .map((entry) => {
        const id = extractTag(entry, 'yt:videoId')
        return {
          id,
          title: extractTag(entry, 'title'),
          url: `https://www.youtube.com/watch?v=${id}`,
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          publishedAt: extractTag(entry, 'published'),
          description: extractTag(entry, 'media:description'),
        }
      })
      .filter((v) => v.id)
  } catch {
    return []
  }
}

/** youtube.com/shorts/<id> answers 200 for a Short and redirects for anything else */
async function isShort(id: string): Promise<boolean> {
  try {
    const res = await fetch(`https://www.youtube.com/shorts/${id}`, {
      method: 'HEAD',
      redirect: 'manual',
    })
    return res.status === 200
  } catch {
    return false
  }
}

/**
 * Newest Shorts and long videos from the whole channel, no API key needed.
 * Every channel has two auto-filled playlists: UUSH… (Shorts) and UULF…
 * (long videos). If those feeds fail, the channel feed is split by checking
 * each video's /shorts/ URL.
 */
export async function fetchChannelVideos(
  channelId: string,
  limit = 8,
): Promise<{ shorts: YoutubeVideo[]; videos: YoutubeVideo[] }> {
  if (!/^UC[\w-]{22}$/.test(channelId)) return { shorts: [], videos: [] }
  const suffix = channelId.slice(2)

  let [shorts, videos] = await Promise.all([
    fetchFeed(`playlist_id=UUSH${suffix}`),
    fetchFeed(`playlist_id=UULF${suffix}`),
  ])

  if (shorts.length === 0 && videos.length === 0) {
    const all = await fetchFeed(`channel_id=${channelId}`)
    const flags = await Promise.all(all.map((v) => isShort(v.id)))
    shorts = all.filter((_, i) => flags[i])
    videos = all.filter((_, i) => !flags[i])
  }

  return { shorts: shorts.slice(0, limit), videos: videos.slice(0, limit) }
}

/** Videos from one playlist, newest first */
export async function fetchPlaylistVideos(
  playlistId: string,
  limit = 6,
): Promise<YoutubeVideo[]> {
  if (!playlistId) return []
  return (await fetchFeed(`playlist_id=${playlistId}`)).slice(0, limit)
}
