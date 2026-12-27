import { useMemo, useRef } from 'react'

/**
 * For Radix dialogs opened from code instead of a Dialog.Trigger: remembers
 * what had focus when the dialog opened and gives it back on close. Without
 * this, keyboard users land at the top of the page. Spread the result on
 * Dialog.Content.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null)
  return useMemo(
    () => ({
      // Runs just before focus moves into the dialog
      onOpenAutoFocus: () => {
        opener.current = document.activeElement as HTMLElement | null
      },
      onCloseAutoFocus: (event: Event) => {
        event.preventDefault()
        opener.current?.focus({ preventScroll: true })
      },
    }),
    [],
  )
}
