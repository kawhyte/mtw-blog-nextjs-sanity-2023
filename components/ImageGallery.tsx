// components/ImageGallery.tsx

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useReturnFocus } from 'hooks/useReturnFocus'
import { urlForImage } from 'lib/sanity.image'
import type { VisitPhotoGroup } from 'lib/visitPhotoGroups'
import { X } from 'lucide-react'
import Image from 'next/image'
import React, { useRef } from 'react'

import SanityImage from './SanityImage'
import SectionTitle from './SectionTitle'

// --- Interfaces ---
export interface GalleryImage {
  _key?: string
  alt?: string
  caption?: string
  category?: string
  /** Revisit photos only: the earlier photo of the same spot */
  compareWith?: GalleryImage
  asset?: {
    _ref: string
    _type: 'reference'
    metadata?: {
      dimensions?: {
        width: number
        height: number
      }
      lqip?: string
    }
  }
}

export interface ImageGalleryProps {
  images?: GalleryImage[]
  title?: string
  className?: string
  isOpen: boolean
  openModal: () => void
  closeModal: () => void
  showInlineGrid?: boolean
  /** Photos split by visit (newest first). When set, the modal shows visit
   * chips and a section per visit instead of the category Photo Tour. */
  visitGroups?: VisitPhotoGroup[]
  /** "all" or a group key; controlled so the page can open one visit */
  visitFilter?: string
  onVisitFilterChange?: (key: string) => void
}

// --- Category label map (value → display name) ---
const CATEGORY_LABELS: Record<string, string> = {
  // Hotels
  bedroom: 'Bedroom',
  bathroom: 'Bathroom',
  'living-area': 'Living Area',
  'kitchen-coffee': 'Kitchen / Coffee Station',
  view: 'View from the Room',
  'pool-fitness': 'Pool & Fitness',
  // Food
  'food-drinks': 'Food & Drinks',
  interior: 'Interior & Atmosphere',
  exterior: 'Exterior',
  menu: 'Menu',
  // Arenas
  court: 'Seating & Game Floor',
  concessions: 'Concessions & Food',
  lobby: 'Entrances & Lobby',
  // Cruises
  cabin: 'Cabin',
  dining: 'Dining',
  ship: 'Ship & Public Spaces',
  entertainment: 'Entertainment & Activities',
  'sports-fitness': 'Sports & Fitness',
  ports: 'Ports & Excursions',
  // Shared
  other: 'Additional Photos',
}

export function getCategoryLabel(value: string): string {
  return CATEGORY_LABELS[value] ?? value
}

// --- Main Exported Component ---
export default function ImageGallery({
  images,
  title,
  className,
  isOpen,
  openModal,
  closeModal,
  showInlineGrid = true,
  visitGroups,
  visitFilter = 'all',
  onVisitFilterChange,
}: ImageGalleryProps) {
  const byVisit = !!visitGroups && visitGroups.length > 1
  const hasImages = (images && images.length > 0) || byVisit

  const totalVisitPhotos = byVisit
    ? visitGroups!.reduce((n, g) => n + g.photos.length, 0)
    : 0
  const shownVisitGroups = byVisit
    ? visitGroups!.filter((g) => visitFilter === 'all' || g.key === visitFilter)
    : []

  // Determine if any images have a category set
  const hasCategories = !!images?.some((img) => !!img.category)

  // Build ordered category sections when Photo Tour mode is active
  const categorySections = React.useMemo(() => {
    if (!hasCategories || !images) return []

    // Collect categories in the order they first appear
    const seen = new Set<string>()
    const order: string[] = []
    images.forEach((img) => {
      const cat = img.category || 'other'
      if (!seen.has(cat)) {
        seen.add(cat)
        order.push(cat)
      }
    })
    // Always put 'other' / uncategorised last
    if (seen.has('other')) {
      const idx = order.indexOf('other')
      order.splice(idx, 1)
      order.push('other')
    }
    // Check for uncategorised images and add an 'other' bucket if needed
    const hasUncategorised = images.some((img) => !img.category)
    if (hasUncategorised && !seen.has('other')) {
      order.push('other')
    }

    return order.map((cat) => ({
      key: cat,
      label: getCategoryLabel(cat),
      photos: images.filter((img) => (img.category || 'other') === cat),
    }))
  }, [hasCategories, images])

  const returnFocus = useReturnFocus()

  // Refs for each category section so we can scroll to them
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

  function scrollToSection(key: string) {
    const el = sectionRefs.current[key]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section
      className={`w-full ${showInlineGrid ? 'my-6' : ''} ${className || ''}`}
    >
      {showInlineGrid && (
        <div className="container mx-auto px-4">
          {title && (
            <div className="pb-2">
              <SectionTitle header={title} />
            </div>
          )}

          {hasImages ? (
            <div className="columns-1 gap-4 space-y-4 sm:columns-2 md:columns-3 lg:columns-4">
              {(images ?? []).map((item, i) => {
                if (!item?.asset) return null
                const imageUrl = urlForImage(item)
                  .width(1600)
                  .quality(75)
                  .auto('format')
                  .url()
                const imageAlt = item.alt || `Gallery image ${i + 1}`
                const blurData = item.asset.metadata?.lqip
                const hasCaption =
                  item.caption && item.caption.trim().length > 0

                return (
                  <div
                    key={item._key || `gallery-${i}`}
                    className="break-inside-avoid group relative cursor-pointer"
                    onClick={openModal}
                  >
                    <Image
                      className="h-auto w-full rounded-lg object-cover shadow-md transition-all duration-300 group-hover:shadow-xl group-hover:scale-105"
                      src={imageUrl}
                      alt={imageAlt}
                      width={item.asset.metadata?.dimensions?.width || 800}
                      height={item.asset.metadata?.dimensions?.height || 600}
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      placeholder={blurData ? 'blur' : 'empty'}
                      blurDataURL={blurData}
                    />
                    <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors duration-300 rounded-lg" />
                    {hasCaption && (
                      <div className="absolute inset-0 flex items-end rounded-lg bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-3">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {item.caption}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-center text-muted-foreground">
              The gallery is currently empty.
            </p>
          )}
        </div>
      )}

      {/* --- Full-Screen Gallery Modal --- */}
      <DialogPrimitive.Root
        open={isOpen && hasImages}
        onOpenChange={(open) => !open && closeModal()}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-background" />
          <DialogPrimitive.Content
            {...returnFocus}
            aria-describedby={undefined}
            className="fixed inset-0 z-[60] overflow-y-auto bg-background outline-none"
          >
            {/* Sticky header */}
            <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
              <div className="flex items-center justify-between p-4">
                <DialogPrimitive.Title asChild>
                  <span className="font-semibold text-foreground">
                    {byVisit
                      ? `All photos (${totalVisitPhotos})`
                      : hasCategories
                        ? 'Photo Tour'
                        : `All photos (${(images ?? []).length})`}
                  </span>
                </DialogPrimitive.Title>
                <DialogPrimitive.Close
                  className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Close gallery"
                >
                  <X className="h-6 w-6" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              {/* Visit chips: show one visit's photos or all of them */}
              {byVisit && (
                <div
                  className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-hide"
                  role="group"
                  aria-label="Show photos from"
                >
                  {[
                    { key: 'all', label: 'All', count: totalVisitPhotos },
                    ...visitGroups!.map((g) => ({
                      key: g.key,
                      label: g.month,
                      count: g.photos.length,
                    })),
                  ].map((chip) => {
                    const on = visitFilter === chip.key
                    return (
                      <button
                        key={chip.key}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onVisitFilterChange?.(chip.key)}
                        className={`flex min-h-[40px] flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors ${
                          on
                            ? 'bg-foreground text-background'
                            : 'bg-muted text-foreground hover:bg-border'
                        }`}
                      >
                        {chip.label}
                        <span className="font-semibold opacity-60">
                          {chip.count}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Category tabs, only shown when categories are present */}
              {!byVisit && hasCategories && (
                <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-hide">
                  {categorySections.map((section) => (
                    <button
                      key={section.key}
                      onClick={() => scrollToSection(section.key)}
                      className="flex-shrink-0 rounded-full border border-border px-4 py-1.5 text-sm font-medium transition-colors hover:bg-muted hover:border-foreground/30 whitespace-nowrap"
                    >
                      {section.label}
                      <span className="ml-1.5 text-muted-foreground text-xs">
                        ({section.photos.length})
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Scrollable content */}
            <div className="mx-auto max-w-6xl p-4 md:p-8 space-y-10">
              {byVisit ? (
                shownVisitGroups.map((group) => (
                  <div key={group.key}>
                    <div className="mb-4 flex items-baseline gap-2 border-t border-border pt-4 first:border-t-0 first:pt-0">
                      <h2 className="text-title font-semibold text-foreground">
                        {group.title}
                      </h2>
                      <span className="text-sm font-medium text-muted-foreground">
                        {group.photos.length}{' '}
                        {group.photos.length === 1 ? 'photo' : 'photos'}
                      </span>
                    </div>
                    <div className="columns-1 md:columns-2 space-y-4">
                      {group.photos.map((item, i) => {
                        if (!item?.asset) return null
                        const hasCaption =
                          item.caption && item.caption.trim().length > 0
                        return (
                          <div
                            key={item._key || `${group.key}-${i}`}
                            className="break-inside-avoid flex flex-col gap-2"
                          >
                            <div className="relative">
                              <SanityImage
                                image={item as any}
                                width={1600}
                                sizes="(max-width: 768px) 100vw, 560px"
                                quality={75}
                                className="h-auto w-full rounded-lg object-cover"
                                alt={
                                  item.alt || `${group.title} photo ${i + 1}`
                                }
                                loading={i < 2 ? 'eager' : 'lazy'}
                              />
                              {/* Which visit this photo is from, even full screen */}
                              <span
                                className={`absolute bottom-2 left-2 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide shadow ${
                                  group.revisit
                                    ? 'bg-white text-gray-900'
                                    : 'bg-gray-900/75 text-white'
                                }`}
                              >
                                {group.month}
                              </span>
                            </div>
                            {hasCaption && (
                              <p className="px-1 text-sm text-muted-foreground">
                                {item.caption}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))
              ) : hasCategories ? (
                // Photo Tour mode, sections with headings
                categorySections.map((section) => (
                  <div
                    key={section.key}
                    ref={(el) => {
                      sectionRefs.current[section.key] = el
                    }}
                    className="scroll-mt-32"
                  >
                    <h2 className="mb-4 text-title font-semibold text-foreground">
                      {section.label}
                    </h2>
                    <div className="columns-1 md:columns-2 space-y-4">
                      {section.photos.map((item, i) => {
                        if (!item?.asset) return null
                        const imageAlt =
                          item.alt || `${section.label} photo ${i + 1}`
                        const hasCaption =
                          item.caption && item.caption.trim().length > 0

                        return (
                          <div
                            key={item._key || `${section.key}-${i}`}
                            className="break-inside-avoid flex flex-col gap-2"
                          >
                            <SanityImage
                              image={item as any}
                              width={1600}
                              sizes="(max-width: 768px) 100vw, 560px"
                              quality={75}
                              className="h-auto w-full rounded-lg object-cover"
                              alt={imageAlt}
                              loading={i < 2 ? 'eager' : 'lazy'}
                            />
                            {hasCaption && (
                              <p className="px-1 text-sm text-muted-foreground">
                                {item.caption}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))
              ) : (
                // Flat mode, existing behaviour
                <div className="columns-1 md:columns-2 space-y-4">
                  {(images ?? []).map((item, i) => {
                    if (!item?.asset) return null
                    const imageAlt = item.alt || `Gallery image ${i + 1}`
                    const hasCaption =
                      item.caption && item.caption.trim().length > 0

                    return (
                      <div
                        key={item._key || `modal-${i}`}
                        className="break-inside-avoid flex flex-col gap-2"
                      >
                        <SanityImage
                          image={item as any}
                          width={1600}
                          sizes="(max-width: 768px) 100vw, 560px"
                          className="h-auto w-full rounded-lg object-cover"
                          alt={imageAlt}
                          loading={i < 2 ? 'eager' : 'lazy'}
                        />
                        {hasCaption && (
                          <p className="px-1 text-sm text-muted-foreground">
                            {item.caption}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </section>
  )
}
