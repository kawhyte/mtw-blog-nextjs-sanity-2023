import { ArrowRight } from 'lucide-react'

import DeltaPill, { roundScore } from './DeltaPill'

interface ScoreChangePillProps {
  /** Overall score before, on the 0 to 5 display scale, e.g. "3.8" */
  from: string
  /** Overall score after, e.g. "4.0" */
  to: string
  className?: string
}

/** "3.8 → 4.0 / 5 ↑ 0.2": how the overall score moved between visits */
export default function ScoreChangePill({
  from,
  to,
  className = '',
}: ScoreChangePillProps) {
  const diff = roundScore(parseFloat(to) - parseFloat(from))
  return (
    <span
      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-muted py-1 pl-3 pr-1.5 text-sm font-semibold tabular-nums text-foreground pastel:rounded-lg pastel:bg-white ${className}`}
    >
      <span className="sr-only">Overall score went from </span>
      {from}
      <ArrowRight className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only"> to </span>
      {to}
      <span className="text-muted-foreground"> / 5</span>
      {diff !== 0 && <DeltaPill diff={diff} />}
    </span>
  )
}
