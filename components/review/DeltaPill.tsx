import { ArrowDown, ArrowUp } from 'lucide-react'

/** Round a 0 to 5 score to one decimal, so shown numbers and pills agree */
export const roundScore = (n: number) => Math.round(n * 10) / 10

interface DeltaPillProps {
  /** Change on the 0 to 5 display scale, e.g. -1 or 0.5 */
  diff: number
  className?: string
}

/**
 * Soft tinted pill for a score change ("↓ 1.0" / "↑ 0.5"), used for
 * revisits. The arrow and number carry the meaning, so it never relies on
 * red and green alone.
 */
export default function DeltaPill({ diff, className = '' }: DeltaPillProps) {
  const up = diff > 0
  const Arrow = up ? ArrowUp : ArrowDown
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full py-0.5 pl-1 pr-1.5 text-xs font-bold tabular-nums leading-tight ${
        up ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
      } ${className}`}
    >
      <Arrow className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{up ? 'up' : 'down'} </span>
      {Math.abs(diff).toFixed(1)}
    </span>
  )
}
