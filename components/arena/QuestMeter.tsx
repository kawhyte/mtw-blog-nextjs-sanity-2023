/**
 * The arena quest bar: one segment per arena. On load the visited segments
 * fill left to right (CSS only, see .quest-seg in globals.css), and when the
 * end is close (3 or fewer left) the empty slots breathe twice, so the eye
 * lands on what's still to go. Plays once; reduced motion shows it still.
 *
 * The segments fade from the text colour around the bar (currentColor) to
 * QUEST_GREEN, which the very last arena gets in full.
 */

// Past this many arenas the segments get too thin to read, so it's one bar
const MAX_SEGMENTS = 60
const CLOSE = 3

// A deeper shade of the site's pastel green (#A5EFA7), which all but vanishes
// on the pale blue panel; this one is 3.3:1 against it
const QUEST_GREEN = '#23994A'

/** Colour of segment i: no green on the first, all green on the last */
const segmentColor = (i: number, total: number) =>
  `color-mix(in oklab, ${QUEST_GREEN} ${Math.round((i / Math.max(total - 1, 1)) * 100)}%, currentColor)`

export default function QuestMeter({
  visited,
  total,
  size = 'md',
  className = 'w-full',
}: {
  visited: number
  total: number
  /** md: the homepage hero. sm: the thinner line on /arenas */
  size?: 'md' | 'sm'
  className?: string
}) {
  const left = Math.max(total - visited, 0)
  const height = size === 'md' ? 'h-2.5' : 'h-2'
  const a11y = {
    role: 'progressbar',
    'aria-label': 'Arenas visited',
    'aria-valuemin': 0,
    'aria-valuemax': total,
    'aria-valuenow': visited,
  } as const

  if (total <= 0 || total > MAX_SEGMENTS) {
    return (
      <div
        {...a11y}
        className={`quest-track ${height} overflow-hidden rounded-full ${className}`}
      >
        <div
          className="quest-bar h-full w-full bg-current"
          style={{ transform: `scaleX(${total > 0 ? visited / total : 0})` }}
        />
      </div>
    )
  }

  const close = left > 0 && left <= CLOSE
  return (
    <div {...a11y} className={`flex ${height} gap-[2px] ${className}`}>
      {Array.from({ length: total }, (_, i) => {
        const ends = `${i === 0 ? 'rounded-l-full' : ''} ${i === total - 1 ? 'rounded-r-full' : ''}`
        return i < visited ? (
          <span
            key={i}
            className={`quest-seg min-w-0 flex-1 rounded-[2px] bg-current ${ends}`}
            style={
              {
                '--i': i,
                backgroundColor: segmentColor(i, total),
              } as React.CSSProperties
            }
          />
        ) : (
          <span
            key={i}
            // When close, the slot(s) to go get a readable minimum width
            className={`quest-slot flex-1 rounded-[2px] border-[1.5px] ${ends} ${close ? 'quest-gap min-w-3.5' : 'min-w-0'}`}
            style={{ '--n': visited } as React.CSSProperties}
          />
        )
      })}
    </div>
  )
}
