import BlogHeader from 'components/BlogHeader'
import Layout from 'components/BlogLayout'
import Footer from 'components/Footer'
import StaticPageHead from 'components/StaticPageHead'
import { pastelLink } from 'components/ui/pastel-styles'
import {
  guideLine,
  HOTEL_SCORING_GUIDE_PATH,
  HOTEL_TIER_GUIDE,
  HOTEL_TIER_LABELS,
  HOTEL_TIERS,
  type TierGuideEntry,
} from 'lib/hotelTierGuide'
import { getSettings } from 'lib/sanity.client'
import type { Settings } from 'lib/sanity.queries'
import type { GetStaticProps } from 'next'
import Link from 'next/link'

function Line({ ten, seven }: { ten: string; seven: string }) {
  return (
    <div className="flex flex-col gap-1 text-sm leading-relaxed">
      <span>
        <b className="text-success">10</b>{' '}
        <span className="text-foreground">{ten}</span>
      </span>
      <span>
        <b className="text-warning">7</b>{' '}
        <span className="text-muted-foreground">{seven}</span>
      </span>
    </div>
  )
}

function Row({ entry }: { entry: TierGuideEntry }) {
  return (
    <li className="grid gap-3 border-t border-border p-4 sm:p-5 lg:grid-cols-[180px_repeat(3,minmax(0,1fr))] lg:gap-6">
      <div>
        <h2 className="text-base font-extrabold text-foreground">
          {entry.label}
        </h2>
        <span className="text-xs font-medium text-muted-foreground">
          {entry.weight}% of score
        </span>
      </div>
      {entry.same ? (
        <div className="rounded-xl bg-muted/60 p-3 lg:col-span-3">
          <span className="mb-1.5 inline-block text-sm text-muted-foreground">
            Same bar for every tier
          </span>
          <Line {...entry.same} />
        </div>
      ) : (
        HOTEL_TIERS.map((tier) => (
          <div key={tier}>
            {/* Tier names head the columns on large screens */}
            <span className="mb-1 block text-sm font-bold text-muted-foreground lg:hidden">
              {HOTEL_TIER_LABELS[tier]}
            </span>
            <Line {...guideLine(entry, tier)} />
          </div>
        ))
      )}
    </li>
  )
}

export default function HowWeScoreHotels({ settings }: { settings: Settings }) {
  return (
    <>
      <StaticPageHead
        settings={settings}
        title="How we score hotels"
        description="Every hotel is judged against its own tier: Economy, Mid-Scale or Luxury. What a 10 and a 7 look like for each rating."
        path={HOTEL_SCORING_GUIDE_PATH}
      />
      <Layout preview={false} loading={false}>
        <BlogHeader level={1} />
        <div className="theme-pastel bg-white text-foreground">
          <div className="container mx-auto max-w-6xl px-5 pb-16 pt-6">
            <Link
              href="/hotels"
              className={`inline-flex min-h-11 items-center font-bold ${pastelLink}`}
            >
              All hotel reviews
            </Link>
            <h1 className="mt-2 text-section font-extrabold leading-tight text-foreground">
              How we score hotels
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/80">
              Every hotel gets the same nine ratings with the same weights. What
              changes is the bar: we judge each hotel against others in its
              tier, so a Luxury bed is held to a Luxury standard and an Economy
              stay is not marked down for missing a spa. A 10 is the best we
              would expect for the tier, and a 7 is fine, what you would expect.
              A 0 means missing or broken, so no gym or no pool is a 0.
            </p>
            <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-white">
              <div className="hidden grid-cols-[180px_repeat(3,minmax(0,1fr))] gap-6 bg-muted px-5 py-3 lg:grid">
                <span />
                {HOTEL_TIERS.map((tier) => (
                  <span
                    key={tier}
                    className="text-sm font-extrabold text-foreground"
                  >
                    {HOTEL_TIER_LABELS[tier]}
                  </span>
                ))}
              </div>
              <ul className="-mt-px">
                {HOTEL_TIER_GUIDE.map((entry) => (
                  <Row key={entry.key} entry={entry} />
                ))}
              </ul>
            </div>
          </div>
        </div>
        <Footer />
      </Layout>
    </>
  )
}

export const getStaticProps: GetStaticProps<{
  settings: Settings
}> = async () => ({
  props: { settings: await getSettings() },
  revalidate: 3600,
})
