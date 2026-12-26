/**
 * YouTube only plays inside a page from its /embed/ address. Shorts are tall,
 * so they are flagged to get a 9:16 player.
 */
export const youtubeEmbed = (url: string) => {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(shorts)\/|embed\/))([\w-]{11})/,
  )
  return {
    src: match ? `https://www.youtube.com/embed/${match[2]}` : url,
    isShort: Boolean(match?.[1]),
  }
}
