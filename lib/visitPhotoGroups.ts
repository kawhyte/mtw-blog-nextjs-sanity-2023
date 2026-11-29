import type { GalleryImage } from 'components/ImageGallery'
import { format, parseISO } from 'date-fns'

export interface VisitPhotoGroup {
  /** "original" or the revisit date, e.g. "2026-11-26" */
  key: string
  /** Short month label for chips and photo tags, e.g. "Nov 2026" */
  month: string
  /** Section heading, e.g. "Nov 2026 revisit" */
  title: string
  revisit: boolean
  photos: GalleryImage[]
}

/** Stable key for a revisit's photos, shared by the gallery and the revisit section */
export const revisitPhotoKey = (visitDate: string) => visitDate.slice(0, 10)

/**
 * Splits "Show all photos" by visit, newest revisit first and the original
 * visit last. Returns [] when no revisit has photos, so the gallery stays
 * exactly as it is today.
 */
export function buildVisitPhotoGroups(
  originalDate: string | undefined,
  originalPhotos: GalleryImage[],
  revisits: { visitDate?: string; photos?: GalleryImage[] }[] | undefined,
  originalTitle = 'first stay',
): VisitPhotoGroup[] {
  const withPhotos = (revisits ?? [])
    .filter(
      (r): r is { visitDate: string; photos: GalleryImage[] } =>
        Boolean(r.visitDate) && Boolean(r.photos?.some((p) => p?.asset)),
    )
    .sort((a, b) => b.visitDate.localeCompare(a.visitDate))
  if (!withPhotos.length) return []

  const month = (d: string) => format(parseISO(d), 'MMM yyyy')
  const groups: VisitPhotoGroup[] = withPhotos.map((r) => ({
    key: revisitPhotoKey(r.visitDate),
    month: month(r.visitDate),
    title: `${month(r.visitDate)} revisit`,
    revisit: true,
    photos: r.photos.filter((p) => p?.asset),
  }))
  if (originalPhotos.length) {
    const m = originalDate ? month(originalDate) : 'First visit'
    groups.push({
      key: 'original',
      month: m,
      title: originalDate ? `${m} ${originalTitle}` : 'First visit',
      revisit: false,
      photos: originalPhotos,
    })
  }
  return groups
}
