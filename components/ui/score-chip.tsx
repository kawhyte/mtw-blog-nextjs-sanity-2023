/** Green from 4.0, butter from 3.0, peach below; goes by the score as shown */
export const chipColor = (display: string) => {
  const score = Number(display)
  if (score >= 4) return 'bg-pastel-green'
  if (score >= 3) return 'bg-pastel-butter'
  return 'bg-pastel-peach'
}

/**
 * The pastel score chip for the corner of a photo. Use it inside
 * `.theme-pastel`; pages with the old look still use PhotoScore.
 */
export default function ScoreChip({
  score,
  textRating,
  className = 'absolute left-2.5 top-2.5 z-30',
}: {
  score: number
  textRating: string
  /** Where the chip sits; the default is the photo's top left corner */
  className?: string
}) {
  const display = score.toFixed(1)
  return (
    <span
      role="img"
      aria-label={`Rated ${display} out of 5, ${textRating}`}
      className={`flex h-10 min-w-13.5 items-center justify-center rounded-[10px] px-2.5 text-[1.375rem] font-bold leading-none tracking-tight text-pastel-ink ${chipColor(display)} ${className}`}
    >
      {display}
    </span>
  )
}

/**
 * The chip's colours for a score badge shared with old-look pages: they only
 * apply inside `.theme-pastel` (and win over an inline background).
 */
export const pastelScoreClass = (display: string) => {
  const score = Number(display)
  const base = 'pastel:text-pastel-ink!'
  if (score >= 4) return `${base} pastel:bg-pastel-green!`
  if (score >= 3) return `${base} pastel:bg-pastel-butter!`
  return `${base} pastel:bg-pastel-peach!`
}
