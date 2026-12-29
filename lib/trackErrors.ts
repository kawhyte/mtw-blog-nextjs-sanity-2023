type Send = (error: unknown) => void

// Browser noise that is never a problem with the site
const IGNORED = /ResizeObserver loop|^Script error\.?$/

let send: Send | null = null
const waiting: unknown[] = []

/** Reports an error, holding it until PostHog has loaded */
export function reportError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  if (IGNORED.test(message)) return
  if (send) send(error)
  // Capped, so a page stuck throwing can't fill memory
  else if (waiting.length < 20) waiting.push(error)
}

export function startSendingErrors(fn: Send) {
  send = fn
  waiting.splice(0).forEach(fn)
}
