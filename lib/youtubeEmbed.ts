/** The video id in any YouTube link. Shorts are tall, so they get a 9:16 player. */
export const parseYoutubeUrl = (url: string) => {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(shorts)\/|embed\/|live\/))([\w-]{11})/,
  )
  return { id: match?.[2] ?? null, isShort: Boolean(match?.[1]) }
}
