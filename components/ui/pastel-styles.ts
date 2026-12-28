// Shared link and button styles of the pastel look; use inside `.theme-pastel`.

/** Text link beside a section title: navy with a berry underline */
export const pastelLink =
  'text-base underline decoration-primary decoration-2 underline-offset-[5px] hover:text-primary'

/** Square arrow button for swipe rows */
export const pastelArrow =
  'flex h-10.5 w-10.5 items-center justify-center rounded-[10px] bg-background text-foreground transition-colors enabled:hover:bg-pastel-butter disabled:cursor-default disabled:opacity-45'

/**
 * Faint navy hairline around a card photo (inset ring on ::after, above the
 * photo), so bright photos keep a clean edge without a heavy frame. The
 * photo box needs `relative` and `overflow-hidden`; applies only inside
 * `.theme-pastel`.
 */
export const pastelPhotoRing =
  "pastel:after:pointer-events-none pastel:after:absolute pastel:after:inset-0 pastel:after:rounded-[inherit] pastel:after:shadow-[inset_0_0_0_1px_rgb(52_64_122/0.14)] pastel:after:content-['']"
