import { HOVER_ZOOM } from 'components/PreviewImage'
import SanityImage from 'components/SanityImage'
import type { Essential } from 'lib/sanity.queries'
import { ChevronDown, X } from 'lucide-react'

// Store names for the button; anything else shows its domain ("Dji.com" style)
const STORES: Record<string, string> = {
  amazon: 'Amazon',
  rei: 'REI',
  nike: 'Nike',
  temu: 'Temu',
  dji: 'DJI',
  blackgirlsunscreen: 'Black Girl Sunscreen',
}

export function storeName(link?: string) {
  if (!link) return null
  try {
    const host = new URL(link).hostname.replace(/^www\./, '')
    const brand = host.split('.').slice(-2, -1)[0] ?? host
    return STORES[brand] ?? brand.charAt(0).toUpperCase() + brand.slice(1)
  } catch {
    return null
  }
}

const priceLabel = (price?: number) =>
  price && price > 0
    ? `$${Number.isInteger(price) ? price : price.toFixed(2)}`
    : null

/** Plain text of the short Portable Text description */
const descriptionText = (description: Essential['description']) =>
  Array.isArray(description)
    ? description
        .map((block: any) =>
          (block?.children ?? []).map((child: any) => child.text).join(''),
        )
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
    : ''

/** One product: photo, name, why we pack it, price and the store button */
export default function GearCard({
  item,
  priority = false,
  noteOpen = false,
  onToggleNote,
}: {
  item: Essential
  priority?: boolean
  /** "How we use it" is open under this card's row */
  noteOpen?: boolean
  onToggleNote?: () => void
}) {
  const blurb = item.whyWePack?.trim() || descriptionText(item.description)
  const price = priceLabel(item.price)
  const store = storeName(item.link)

  return (
    // The id lets the homepage link straight to this item
    <div
      id={`gear-${item._id}`}
      className="flex min-w-0 scroll-mt-28 flex-col gap-2"
    >
      <a
        href={item.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative block aspect-square overflow-hidden rounded-2xl bg-background"
      >
        {item.productImage?.asset && (
          <SanityImage
            image={item.productImage}
            width={600}
            alt={item.name ?? 'Travel gear'}
            sizes="(min-width: 1024px) 290px, (min-width: 768px) 30vw, 45vw"
            priority={priority}
            className={`h-full w-full object-contain p-[8%] mix-blend-multiply ${HOVER_ZOOM}`}
          />
        )}
        {item.featured && (
          <span className="absolute left-2.5 top-2.5 rounded-lg bg-pastel-butter px-2.5 py-1 text-sm font-bold text-pastel-ink">
            Must pack
          </span>
        )}
      </a>
      <span className="text-sm font-bold leading-snug sm:text-base">
        {item.name?.replace(/\s+/g, ' ')}
      </span>
      {blurb && (
        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
          {blurb}
        </p>
      )}
      {(price || store) && (
        <div className="mt-0.5 flex min-w-0 items-center gap-2">
          {price && <b className="text-sm sm:text-base">{price}</b>}
          {store && item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Get ${item.name} at ${store} (opens in a new tab)`}
              className="inline-flex min-h-9 min-w-0 items-center text-sm font-bold underline decoration-primary decoration-2 underline-offset-[5px] hover:text-primary"
            >
              {store}
            </a>
          )}
        </div>
      )}
      {item.howWeUseIt && onToggleNote && (
        <button
          type="button"
          aria-expanded={noteOpen}
          aria-controls={`note-${item._id}`}
          onClick={onToggleNote}
          className={`mt-0.5 inline-flex min-h-10 items-center gap-1.5 self-start rounded-[10px] px-3 text-sm font-bold transition-colors sm:text-base ${
            noteOpen
              ? 'bg-foreground text-white'
              : 'bg-background text-foreground hover:bg-pastel-butter'
          }`}
        >
          How we use it
          <ChevronDown
            className={`h-4 w-4 transition-transform ${noteOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  )
}

/**
 * "How we use it", a full-width panel under the card's row. Always in the
 * HTML (closed = hidden) so search engines can read every note.
 */
export function GearNote({
  item,
  open,
  onClose,
}: {
  item: Essential
  open: boolean
  onClose: () => void
}) {
  const price = priceLabel(item.price)
  const store = storeName(item.link)
  return (
    <div
      id={`note-${item._id}`}
      className={`relative col-span-full gap-3.5 rounded-2xl bg-background p-4 sm:gap-6 sm:p-6 ${
        open ? 'flex' : 'hidden'
      }`}
    >
      {item.productImage?.asset && (
        <div className="w-24 shrink-0 self-start overflow-hidden rounded-xl bg-white sm:w-40">
          <SanityImage
            image={item.productImage}
            width={320}
            alt=""
            sizes="160px"
            className="aspect-square h-full w-full object-contain p-2"
          />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2 pr-10 sm:gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-bold sm:text-xl">
            {item.name?.replace(/\s+/g, ' ')}
          </span>
          {item.featured && (
            <span className="rounded-lg bg-pastel-butter px-2.5 py-1 text-sm font-bold text-pastel-ink">
              Must pack
            </span>
          )}
        </div>
        <span className="text-base text-muted-foreground">How we use it</span>
        <p className="text-base leading-relaxed">{item.howWeUseIt}</p>
        {(price || store) && (
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            {price && <b className="text-base">{price}</b>}
            {store && item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-[10px] bg-primary px-4 text-base font-bold text-white transition-colors hover:bg-[#A31D4D]"
              >
                Get it at {store}
              </a>
            )}
          </div>
        )}
      </div>
      <button
        type="button"
        aria-label={`Close how we use the ${item.name}`}
        onClick={onClose}
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-white transition-colors hover:bg-pastel-butter"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
