import cn from 'classnames'
import type { ReactNode } from 'react'

interface SectionTitleProps {
  header: string
  description?: string
  align?: 'left' | 'center'
  /** Drop the container + side padding when the title sits inside a column
      that already has its own padding (e.g. the hotel review column) */
  flush?: boolean
  /** Shown after the title, e.g. a visit date chip */
  badge?: ReactNode
}

export default function SectionTitle({
  header,
  description,
  align = 'left',
  flush = false,
  badge,
}: SectionTitleProps) {
  const isCentered = align === 'center'

  return (
    <div
      className={cn(flush ? 'mb-6' : 'container mx-auto px-6 mb-6', {
        'text-center': isCentered,
      })}
    >
      <h2
        className={cn(
          'text-sm font-bold uppercase tracking-widest border-b-4 border-foreground pb-2 mb-6 pastel:border-b-0 pastel:pb-0 pastel:text-title pastel:normal-case pastel:tracking-tight',
          { 'mx-auto max-w-fit': isCentered },
          { 'flex flex-wrap items-center gap-x-3 gap-y-1': !!badge },
        )}
      >
        {header}
        {badge}
      </h2>

      {description && (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg max-w-4xl">
          {description}
        </p>
      )}
    </div>
  )
}
