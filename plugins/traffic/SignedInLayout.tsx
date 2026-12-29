import { stopCountingThisBrowser } from 'lib/ownVisits'
import { useEffect } from 'react'
import type { LayoutProps } from 'sanity'

/**
 * The Studio only renders its layout for someone signed in, and it shares its
 * browser storage with the live site, so opening it is enough to leave this
 * browser's visits out of the numbers.
 */
export function SignedInLayout(props: LayoutProps) {
  useEffect(stopCountingThisBrowser, [])
  return props.renderDefault(props)
}
