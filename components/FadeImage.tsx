import Image, { ImageProps } from 'next/image'
import { useCallback, useState } from 'react'

/**
 * Hover zoom for a photo inside a `group` with overflow-hidden; FadeImage
 * already carries the transition. will-change keeps the photo on its own
 * layer, so it isn't redrawn (a visible twitch) when the zoom starts and ends.
 */
export const HOVER_ZOOM = 'will-change-[scale] group-hover:scale-[1.03]'

interface FadeImageProps extends Omit<
  ImageProps,
  'blurDataURL' | 'placeholder'
> {
  /** Tiny Sanity preview, shown until the photo arrives */
  lqip?: string
}

/**
 * next/image that eases in from its preview. Only opacity and scale animate:
 * the browser can do both without redrawing the photo. Don't animate `filter`
 * (blur) or use transition-all here, that made every photo stutter on load
 * and hover.
 */
export default function FadeImage({
  lqip,
  className,
  onLoad,
  alt,
  ...props
}: FadeImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  // A cached image can finish loading before React hydrates, so onLoad never
  // fires and it would stay faded, check `complete` on mount too.
  const imgRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setIsLoaded(true)
  }, [])

  // The main photo of a page shows at full strength straight away
  const faded = !isLoaded && !props.priority

  return (
    <Image
      {...props}
      alt={alt}
      ref={imgRef}
      placeholder={lqip ? 'blur' : 'empty'}
      blurDataURL={lqip}
      onLoad={(event) => {
        setIsLoaded(true)
        onLoad?.(event)
      }}
      className={`transition-[opacity,scale] duration-300 ease-out ${faded ? 'opacity-60' : 'opacity-100'} ${className ?? ''}`}
    />
  )
}
