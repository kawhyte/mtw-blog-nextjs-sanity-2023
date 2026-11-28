import { format, parseISO } from 'date-fns'

/**
 * What the review header says about a revisit: the latest revisit month and
 * how far the overall score moved since the first visit (0 to 5 scale).
 * Null when there are no revisits.
 */
export function revisitSummary(
  revisits: { visitDate?: string }[] | undefined,
  firstDisplayRating: string | undefined,
  nowDisplayRating: string | undefined,
): { month: string; diff: number; href: string } | undefined {
  const dates = (revisits ?? [])
    .map((r) => r.visitDate)
    .filter((d): d is string => Boolean(d))
    .sort()
  if (!dates.length || !firstDisplayRating || !nowDisplayRating) return undefined
  return {
    month: format(parseISO(dates[dates.length - 1]), 'MMM yyyy'),
    diff:
      Math.round(
        (parseFloat(nowDisplayRating) - parseFloat(firstDisplayRating)) * 10,
      ) / 10,
    href: '#visit-history',
  }
}
