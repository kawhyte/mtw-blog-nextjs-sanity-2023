import { isOwnBrowser } from 'lib/ownVisits'
import { posthogHost, posthogKey } from 'lib/posthog'
import { reportError, startSendingErrors } from 'lib/trackErrors'

// Only real visits: not local or Vercel preview sites, not the Studio, and not
// the Studio's preview pane (an iframe of the site)
const shouldTrack =
  !!posthogKey &&
  /(^|\.)meetthewhytes\.com$/.test(location.hostname) &&
  !location.pathname.startsWith('/studio') &&
  window.self === window.top

async function start() {
  // Loaded after the page, so tracking never slows it down
  const { default: posthog } = await import('posthog-js')
  posthog.init(posthogKey, {
    api_host: posthogHost,
    defaults: '2026-08-30',
    // Stores nothing in the browser. Needs "Enable cookieless tracking" on in
    // PostHog (Settings > Project > Web analytics) or events are ignored
    cookieless_mode: 'always',
    person_profiles: 'never',
    // Page views and errors only
    autocapture: false,
    rageclick: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
    // Errors are caught by the listeners below, which also see the ones thrown
    // before PostHog has loaded
    capture_exceptions: false,
    // Our own visits aren't counted, but errors we run into still are
    ...(isOwnBrowser() && {
      capture_pageview: false,
      capture_pageleave: false,
    }),
  })
  startSendingErrors((error) => posthog.captureException(error))
}

if (shouldTrack) {
  window.addEventListener('error', (event) => {
    // Browser extensions run on the page too
    if (/^\w+-extension:/.test(event.filename)) return
    reportError(event.error ?? event.message)
  })
  window.addEventListener('unhandledrejection', (event) =>
    reportError(event.reason),
  )

  // A blocked or failed download only means this visit isn't counted
  const load = () => start().catch(() => {})
  if (document.readyState === 'complete') load()
  else window.addEventListener('load', load, { once: true })
}
