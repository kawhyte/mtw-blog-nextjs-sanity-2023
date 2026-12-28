import { PortableText, PortableTextMarkComponent } from '@portabletext/react'
import {
  CheckCircle2,
  Scale,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from 'lucide-react'
import React from 'react'

import { Spoiler } from '@/components/ui/spoiler'

import { VisitDateChip } from './review/FirstStay'
import SectionTitle from './SectionTitle'

const VerdictText = ({ content }: { content: any }) => (
  <PortableText
    value={content}
    components={{
      block: {
        normal: ({ children }) => (
          <p className="mt-2 first:mt-0 text-sm md:text-base leading-relaxed text-foreground">
            {children}
          </p>
        ),
      },
      marks: {
        link: (({ children, value }) => (
          <a
            href={value?.href}
            className="text-primary underline decoration-primary decoration-2 underline-offset-2 hover:opacity-75 transition-opacity"
            target="_blank"
            rel="noopener noreferrer"
          >
            {children}
          </a>
        )) as PortableTextMarkComponent,
        strong: (({ children }) => (
          <strong className="font-bold">{children}</strong>
        )) as PortableTextMarkComponent,
        em: (({ children }) => (
          <em className="italic">{children}</em>
        )) as PortableTextMarkComponent,
        underline: (({ children }) => (
          <span className="underline underline-offset-2">{children}</span>
        )) as PortableTextMarkComponent,
      },
    }}
  />
)

const boxHeight = 390 // Max height for spoiler content before collapsing

// --- Reusable Internal Component for Pro/Con/Verdict Boxes ---
export const InfoBox = ({
  title,
  icon,
  color,
  items,
  content,
}: {
  title: string
  icon: React.ReactElement
  color: 'success' | 'destructive' | 'primary'
  items?: string[]
  content?: any
}) => {
  // Dynamically set theme colors based on the 'color' prop
  const themeClasses = {
    success: {
      border: 'border-success',
      text: 'text-success',
      shadow: 'shadow-success/10',
      iconBg: 'bg-success/10',
      pastel: 'pastel:bg-pastel-green/25',
    },
    destructive: {
      border: 'border-destructive',
      text: 'text-destructive',
      shadow: 'shadow-destructive/10',
      iconBg: 'bg-destructive/10',
      pastel: 'pastel:bg-pastel-peach/25',
    },
    primary: {
      border: 'border-success',
      text: 'text-secondary',
      shadow: 'shadow-secondary/10',
      iconBg: 'bg-secondary/10',
      pastel: 'pastel:bg-background',
    },
  }
  const theme = themeClasses[color]

  return (
    <div
      className={`flex h-full flex-col rounded-2xl border-2 bg-card p-5 shadow-lg md:p-6 pastel:border-0 pastel:shadow-none ${theme.border} ${theme.shadow} ${theme.pastel}`}
    >
      {/* Box Header */}
      <div className="flex items-center border-b border-border pb-3 mb-3 pastel:mb-1 pastel:border-0 pastel:pb-0">
        <div
          className={`mr-3 flex h-8 w-8 items-center justify-center rounded-full pastel:hidden ${theme.iconBg}`}
        >
          {React.cloneElement(icon, {
            className: `h-5 w-5 ${theme.text}`,
          })}
        </div>
        <h2
          className={`text-lg font-bold uppercase tracking-wider pastel:normal-case pastel:tracking-tight pastel:text-foreground ${theme.text}`}
        >
          {title}
        </h2>
      </div>

      {/* Box Content */}
      <div className="flex-grow text-sm leading-relaxed text-foreground md:text-base">
        <Spoiler
          maxHeight={boxHeight}
          showLabel="Show more"
          hideLabel="Show less"
        >
          {items && (
            <ul className="pt-2 space-y-2">
              {items.map((item, index) => (
                <li key={index} className="flex items-start">
                  <div className={`mr-2 shrink-0 pt-1 ${theme.text}`}>
                    {color === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : (
                      <XCircle className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
          {content && (
            <div className="pt-2">
              <VerdictText content={content} />
            </div>
          )}
        </Spoiler>
      </div>
    </div>
  )
}

// --- Main Exported Component ---
// layout 'verdictFirst': for narrow content columns (e.g. next to the hotel
// review's side panel), the verdict spans the full width, with the pros and
// cons side by side below it, and no extra container padding.
export default function ProConList({
  positives,
  negatives,
  verdict2,
  layout = 'columns',
  visitLabel,
}: {
  positives?: string[]
  negatives?: string[]
  verdict2?: any
  layout?: 'columns' | 'verdictFirst'
  /** On revisited reviews, e.g. "Apr 2021 stay" */
  visitLabel?: string
}) {
  const showPositives = positives && positives.length > 0
  const showNegatives = negatives && negatives.length > 0
  const showVerdict = verdict2 && verdict2.length > 0

  if (!showPositives && !showNegatives && !showVerdict) {
    return null
  }

  if (layout === 'verdictFirst') {
    return (
      <section className="@container my-12">
        <SectionTitle
          header={'The bottom line'}
          flush
          badge={visitLabel && <VisitDateChip label={visitLabel} />}
        />
        <div className="flex flex-col gap-6">
          {showVerdict && (
            <InfoBox
              title="The verdict"
              icon={<Scale />}
              color="primary"
              content={verdict2}
            />
          )}
          {(showPositives || showNegatives) && (
            <div className="grid grid-cols-1 gap-6 @xl:grid-cols-2">
              {showPositives && (
                <InfoBox
                  title="What we loved"
                  icon={<ThumbsUp />}
                  color="success"
                  items={positives}
                />
              )}
              {showNegatives && (
                <InfoBox
                  title="What we didn't like"
                  icon={<ThumbsDown />}
                  color="destructive"
                  items={negatives}
                />
              )}
            </div>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="my-12">
      <SectionTitle
        header={'The bottom line'}
        badge={visitLabel && <VisitDateChip label={visitLabel} />}
      />
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {showPositives && (
            <InfoBox
              title="What we loved"
              icon={<ThumbsUp />}
              color="success"
              items={positives}
            />
          )}

          {showNegatives && (
            <InfoBox
              title="What we didn't like"
              icon={<ThumbsDown />}
              color="destructive"
              items={negatives}
            />
          )}

          {showVerdict && (
            <InfoBox
              title="The verdict"
              icon={<Scale />}
              color="primary"
              content={verdict2}
            />
          )}
        </div>
      </div>
    </section>
  )
}
