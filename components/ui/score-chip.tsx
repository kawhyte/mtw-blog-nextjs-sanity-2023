/** Green from 4.0, butter from 3.0, peach below; goes by the score as shown */
const chipColor = (display: string) => {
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
}: {
  score: number
  textRating: string
}) {
  const display = score.toFixed(1)
  return (
    <span
      role="img"
      aria-label={`Rated ${display} out of 5, ${textRating}`}
      className={`absolute left-2.5 top-2.5 z-30 flex h-8.5 min-w-11.5 items-center justify-center rounded-[9px] px-2 text-lg font-bold leading-none text-foreground ${chipColor(display)}`}
    >
      {display}
    </span>
  )
}
