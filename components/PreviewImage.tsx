import Image, { ImageProps } from 'next/image'

/**
 * Hover zoom for a photo inside a `group` with overflow-hidden. will-change
 * keeps the photo on its own layer, so it isn't redrawn (a visible twitch)
 * when the zoom starts and ends. The 0.02deg tilt is invisible but needed:
 * Firefox rounds an untilted photo to whole pixels, so a slow zoom moves in
 * jerks. It's on hover only, because a tilted photo is a little softer.
 */
export const HOVER_ZOOM =
  'transition-[scale,rotate] duration-300 ease-out will-change-[scale] group-hover:rotate-[0.02deg] group-hover:scale-[1.03]'

interface PreviewImageProps extends Omit<
  ImageProps,
  'blurDataURL' | 'placeholder'
> {
  /** Tiny Sanity preview, shown until the photo arrives */
  lqip?: string
}

/**
 * next/image that shows the blurry Sanity preview until the photo is ready,
 * then swaps it in place. No load animation on purpose: the server can't know
 * which photos the browser already has, so any starting state (blurred, zoomed
 * or faded) makes loaded photos flicker on every page view.
 */
export default function PreviewImage({
  lqip,
  alt,
  ...props
}: PreviewImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      placeholder={lqip ? 'blur' : 'empty'}
      blurDataURL={lqip}
    />
  )
}
