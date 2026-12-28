import MenuViewer from 'components/MenuViewer'
import SanityImage from 'components/SanityImage'
import { money, VENUE_TYPE, WORTH_IT } from 'lib/cruiseFormat'
import type { CruiseDiningVenue, CruiseReview } from 'lib/sanity.queries'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import {
  Bullets,
  Card,
  CardTitle,
  CruiseSection,
  Eyebrow,
  FoldCard,
  OurTake,
  Pill,
  ScoreBadge,
  SectionVideos,
  toneIcon,
} from './parts'

type Filter = 'all' | 'extra' | 'included' | 'cabin-perk'

// Filter chips only help once the list gets long
const FILTER_MIN = 6

// Sit-down venue types that earn a big card once we rated what we ate there
const SIT_DOWN = ['specialty', 'main-dining', 'exclusive', 'experience']

// Walk-up venue types: nothing to book, even when they cost extra
const WALK_UP = ['cafe', 'casual', 'buffet', 'bar', 'room-service']

/**
 * Restaurants worth planning for get big cards with dish ratings and menus:
 * anything extra cost or a cabin perk, plus included sit-down restaurants
 * with a Best Dish or rated dishes (on lines like Virgin, everything is
 * included). Cafes, quick bites, buffets and bars stay small cards, unless
 * they cost extra and have dishes to show, which only big cards can.
 */
function isPlanned(v: CruiseDiningVenue) {
  const hasDishes = (v.dishes ?? []).some((d) => d.name)
  if (v.cost === 'extra' || v.cost === 'cabin-perk')
    return hasDishes || !WALK_UP.includes(v.venueType ?? '')
  const rated = !!v.bestDish || hasDishes
  return rated && SIT_DOWN.includes(v.venueType ?? '')
}

export default function CruiseDining({ review }: { review: CruiseReview }) {
  const venues = (review.diningVenues ?? []).filter((v) => v.tried !== false)
  const [filter, setFilter] = useState<Filter>('all')
  if (
    !review.diningTake &&
    venues.length === 0 &&
    !review.diningWatchOuts?.length
  )
    return null

  const count = (f: Filter) =>
    venues.filter((v) => (v.cost ?? 'included') === f).length
  const shown = venues.filter(
    (v) => filter === 'all' || (v.cost ?? 'included') === filter,
  )
  const planned = shown.filter((v) => isPlanned(v) && v.worthIt !== 'skip')
  const skipped = shown.filter((v) => isPlanned(v) && v.worthIt === 'skip')
  const everyday = shown.filter((v) => !isPlanned(v))
  const chips: [Filter, string, number][] = (
    [
      ['all', 'All', venues.length],
      ['extra', 'Extra cost', count('extra')],
      ['included', 'Included', count('included')],
      ['cabin-perk', 'Suite perk', count('cabin-perk')],
    ] as [Filter, string, number][]
  ).filter(([, , n]) => n > 0)

  return (
    <CruiseSection
      id="dining"
      title="Dining"
      score={review.cruiseRating?.Dining}
      scoreLabel="Dining score"
    >
      <OurTake text={review.diningTake} />

      {venues.length >= FILTER_MIN && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter restaurants"
        >
          {chips.map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`min-h-11 rounded-[10px] px-4 text-base font-bold transition-colors ${
                filter === key
                  ? 'bg-foreground text-white'
                  : 'bg-background text-foreground hover:bg-pastel-butter'
              }`}
            >
              {label} {n}
            </button>
          ))}
        </div>
      )}

      {planned.length > 0 && (
        <div>
          <h3 className="text-lg font-extrabold md:text-title">
            Restaurants worth planning for
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Sit-down restaurants we tried, including any that cost extra. Book
            these on day one.
          </p>
          <VenueCards venues={planned} cabin={review.cabinType} />
        </div>
      )}

      {skipped.length > 0 && (
        <div>
          <h3 className="text-lg font-extrabold md:text-title">
            {skipped.length === 1 ? 'One we’d skip' : 'Ones we’d skip'}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            We tried {skipped.length === 1 ? 'it' : 'them'} so you don’t have to
            use a booking on {skipped.length === 1 ? 'it' : 'them'}.
          </p>
          <VenueCards venues={skipped} cabin={review.cabinType} />
        </div>
      )}

      {everyday.length > 0 && (
        <div>
          <h3 className="text-lg font-extrabold md:text-title">
            Everyday spots
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {everyday.some((v) => v.cost === 'extra')
              ? 'Included in the fare unless a price is shown.'
              : 'Included in the fare.'}
          </p>
          <div className="mt-4 grid items-start gap-2.5 md:grid-cols-2 md:gap-x-10 md:gap-y-6 lg:grid-cols-3">
            {everyday.map((v) => (
              <FoldCard
                key={v._key}
                tone="plain"
                title={
                  <>
                    <span className="font-heading-family flex-1">{v.name}</span>
                    {typeof v.rating === 'number' && (
                      <ScoreBadge score={v.rating} />
                    )}
                  </>
                }
                aside={[
                  v.venueType && VENUE_TYPE[v.venueType],
                  v.cost === 'extra' && costLabel(v),
                ]
                  .filter(Boolean)
                  .join(' · ')}
                foldable={!!(v.review || v.meals?.length)}
              >
                <div className="text-sm text-muted-foreground md:-mt-3">
                  {[
                    v.venueType && VENUE_TYPE[v.venueType],
                    v.meals?.join(', '),
                    costLabel(v, review.cabinType),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                {v.review && (
                  <p className="mt-2 text-base leading-relaxed">{v.review}</p>
                )}
              </FoldCard>
            ))}
          </div>
        </div>
      )}

      {!!review.diningWatchOuts?.length && (
        <Card tone="red">
          <CardTitle>
            {toneIcon('red')}
            Dining watch-outs
          </CardTitle>
          <Bullets items={review.diningWatchOuts} />
        </Card>
      )}

      <SectionVideos review={review} section="dining" />
    </CruiseSection>
  )
}

const WORTH_TEXT: Record<string, string> = {
  yes: 'text-success',
  once: 'text-foreground',
  skip: 'text-destructive',
}

function costLabel(v: CruiseDiningVenue, cabin?: string) {
  if (v.cost === 'cabin-perk') return cabin ? `${cabin} perk` : 'Cabin perk'
  if (v.cost === 'extra')
    return v.price ? `${money(v.price)} per person` : 'Extra cost'
  return 'Included'
}

/** Rows of two, read left to right, so pairs line up and nothing is left hanging */
function VenueCards({
  venues,
  cabin,
}: {
  venues: CruiseDiningVenue[]
  cabin?: string
}) {
  return (
    <div className="mt-4 grid items-start gap-2.5 md:grid-cols-2 md:gap-6">
      {venues.map((v, i) => {
        // An odd one out spans the row as a side-by-side card, so no gap
        const wide = venues.length % 2 === 1 && i === venues.length - 1
        return (
          <div
            key={v._key}
            className={`min-w-0 ${wide ? 'md:col-span-2' : ''}`}
          >
            <VenueCard venue={v} cabin={cabin} wide={wide} />
          </div>
        )
      })}
    </div>
  )
}

/** "8 dishes we rated", or "8 dishes we tried, 1 rated" when some have no score */
function dishCount(dishes: NonNullable<CruiseDiningVenue['dishes']>) {
  const rated = dishes.filter((d) => typeof d.rating === 'number').length
  const total = `${dishes.length} ${dishes.length === 1 ? 'dish' : 'dishes'} we`
  if (rated === dishes.length) return `${total} rated`
  return rated ? `${total} tried, ${rated} rated` : `${total} tried`
}

/** Columns for a full-width dish list, picked so no photo sits alone in a row */
function wideColumns(count: number) {
  if (count === 2) return 'md:gap-x-4'
  if (count % 5 === 0) return 'md:grid-cols-3 md:gap-x-4 lg:grid-cols-5'
  if (count % 3 === 0 && count % 4 !== 0) return 'md:grid-cols-3 md:gap-x-4'
  return 'md:grid-cols-4 md:gap-x-4'
}

function VenueCard({
  venue: v,
  cabin,
  wide = false,
}: {
  venue: CruiseDiningVenue
  cabin?: string
  /** Tablets up: photo on the left, text on the right, across the full row */
  wide?: boolean
}) {
  const [open, setOpen] = useState(false)
  // Phones list the restaurants as short rows; tapping one opens its card
  const [expanded, setExpanded] = useState(false)
  const worth = v.worthIt && WORTH_IT[v.worthIt]
  const dishes = (v.dishes ?? []).filter((d) => d.name)
  const menu = (v.menu ?? []).filter((m) => m.url)
  const listId = `dishes-${v._key}`
  // Photo-first: the Best Dish photo leads the card when there is one
  const hero = v.bestDish && v.bestDishPhoto?.asset ? v.bestDishPhoto : null
  const bestScore = dishes.find((d) => d.name === v.bestDish)?.rating
  const photoDishes = dishes.filter((d) => d.photo?.asset)
  const plainDishes = dishes.filter((d) => !d.photo?.asset)
  // One or two photos can't fill a full-width row, so the photos and the text
  // rows share two newspaper-style columns instead
  const flow = wide && photoDishes.length <= 2 && plainDishes.length > 1

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl bg-background">
      <h4 className="md:hidden">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`venue-${v._key}`}
          onClick={() => setExpanded((o) => !o)}
          className="flex w-full items-center gap-3 p-2.5 pr-3 text-left"
        >
          {hero && (
            <SanityImage
              image={hero as any}
              width={180}
              height={180}
              alt=""
              sizes="76px"
              className="h-[76px] w-[76px] shrink-0 rounded-xl object-cover"
            />
          )}
          <span className="min-w-0 flex-1">
            <span className="font-heading-family block text-base font-extrabold leading-tight">
              {v.name}
            </span>
            <span className="mt-1 block text-sm font-normal text-muted-foreground">
              {costLabel(v, cabin)}
              {worth && (
                <>
                  {' · '}
                  <b className={WORTH_TEXT[v.worthIt!]}>{worth.label}</b>
                </>
              )}
            </span>
          </span>
          {typeof v.rating === 'number' && <ScoreBadge score={v.rating} />}
          <ChevronDown
            className={`h-5 w-5 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h4>
      <div
        id={`venue-${v._key}`}
        className={`${wide && hero ? 'md:grid md:grid-cols-2' : 'md:block'} ${expanded ? '' : 'hidden'}`}
      >
        {hero && (
          // Whole photo, never cropped: phone shots are mostly portrait, so a
          // blurred copy fills the sides instead of zooming into the plate.
          // Full-width cards are the exception from tablets up: a 4:3 crop, so
          // a tall photo can't stretch the card and leave the text side empty
          <div
            className={`relative h-[300px] overflow-hidden bg-muted md:h-[380px] ${wide ? 'md:aspect-[4/3] md:h-auto md:min-h-[380px] md:w-full' : ''}`}
          >
            {/* Blur lives on the wrapper so SanityImage's load fade can't undo it */}
            <div
              aria-hidden="true"
              className="absolute inset-0 scale-110 blur-2xl brightness-90"
            >
              <SanityImage
                image={hero as any}
                width={400}
                alt=""
                sizes="400px"
                className="h-full w-full object-cover"
              />
            </div>
            <SanityImage
              image={hero as any}
              width={1200}
              alt={hero.alt || v.bestDish || 'Best dish'}
              sizes="(min-width: 768px) 600px, 100vw"
              className={`relative h-full w-full object-contain ${wide ? 'md:absolute md:inset-0 md:object-cover' : ''}`}
            />
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-white py-2 pl-4 pr-2.5 md:inset-x-4 md:bottom-4">
              <div className="min-w-0 flex-1">
                <Eyebrow>Best dish</Eyebrow>
                <div className="text-base font-extrabold md:text-lg">
                  {v.bestDish}
                </div>
              </div>
              {typeof bestScore === 'number' && (
                <ScoreBadge score={bestScore} />
              )}
            </div>
          </div>
        )}

        <div className="p-4 md:p-5">
          <div className="hidden items-start gap-3 md:flex">
            <div className="min-w-0 flex-1">
              <h4 className="font-heading-family text-xl font-extrabold">
                {v.name}
              </h4>
              {v.meals?.length ? (
                <div className="text-sm text-muted-foreground">
                  {v.meals.join(', ')}
                </div>
              ) : null}
            </div>
            {typeof v.rating === 'number' && <ScoreBadge score={v.rating} />}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Pill className="bg-white text-foreground">
              {costLabel(v, cabin)}
            </Pill>
            {v.venueType && (
              <Pill className="bg-white text-foreground">
                {VENUE_TYPE[v.venueType]}
              </Pill>
            )}
            {worth && <Pill className={worth.className}>{worth.label}</Pill>}
          </div>

          {v.bestDish && !hero && (
            <div className="mt-4 rounded-xl bg-white px-3.5 py-2.5">
              <Eyebrow>Best dish</Eyebrow>
              <div className="text-base font-bold">{v.bestDish}</div>
            </div>
          )}

          {v.review && (
            <p className="mt-3 text-base leading-relaxed">{v.review}</p>
          )}

          {(dishes.length > 0 || menu.length > 0) && (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {dishes.length > 0 && (
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={listId}
                  onClick={() => setOpen((o) => !o)}
                  className={`flex min-h-12 w-full items-center justify-center gap-1.5 rounded-[10px] px-4 text-base font-bold transition-colors sm:min-h-11 sm:w-auto ${
                    open
                      ? 'bg-foreground text-white'
                      : 'bg-white hover:bg-pastel-butter'
                  }`}
                >
                  {dishCount(dishes)}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )}
              {menu.length > 0 && (
                <MenuViewer
                  files={menu}
                  restaurant={v.name}
                  triggerClassName="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-white px-4 text-base font-bold transition-colors hover:bg-pastel-butter focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              )}
            </div>
          )}
        </div>

        {/* Outside the text column, so on a wide card the list opens under the
            photo at full width instead of stretching the photo beside it */}
        {open && dishes.length > 0 && (
          <div
            id={listId}
            className={`px-4 pb-4 md:col-span-2 md:px-5 md:pb-5 ${wide && hero ? 'md:pt-5' : ''} ${flow ? 'md:columns-2 md:gap-x-10' : ''}`}
          >
            {photoDishes.length > 0 && (
              <ul
                className={`grid grid-cols-2 gap-x-2.5 gap-y-4 ${flow ? 'break-inside-avoid' : wide ? wideColumns(photoDishes.length) : 'lg:grid-cols-3'}`}
              >
                {photoDishes.map((d) => (
                  <li key={d._key} className="min-w-0">
                    <div className="relative overflow-hidden rounded-xl bg-white">
                      <SanityImage
                        image={d.photo as any}
                        width={480}
                        height={360}
                        alt={d.photo?.alt || d.name || 'Dish'}
                        sizes={
                          wide
                            ? '(min-width: 768px) 33vw, 50vw'
                            : '(min-width: 1024px) 190px, (min-width: 768px) 170px, 50vw'
                        }
                        className="aspect-[4/3] w-full object-cover"
                      />
                      {typeof d.rating === 'number' && (
                        <span className="absolute right-1.5 top-1.5">
                          <ScoreBadge score={d.rating} />
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 text-base font-extrabold leading-snug">
                      {d.name}
                    </div>
                    {d.note && (
                      <div className="mt-0.5 text-sm leading-snug text-muted-foreground">
                        {d.note}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {plainDishes.length > 0 && (
              <ul
                className={`${photoDishes.length > 0 ? 'mt-4' : ''} ${wide && !flow && plainDishes.length > 1 ? 'md:grid md:grid-cols-2 md:gap-x-10' : ''}`}
              >
                {plainDishes.map((d) => (
                  <li
                    key={d._key}
                    className="flex break-inside-avoid items-center gap-3 border-t border-border py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-base font-extrabold">{d.name}</div>
                      {d.note && (
                        <div className="mt-0.5 text-sm leading-snug text-muted-foreground">
                          {d.note}
                        </div>
                      )}
                    </div>
                    {typeof d.rating === 'number' && (
                      <ScoreBadge score={d.rating} />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
