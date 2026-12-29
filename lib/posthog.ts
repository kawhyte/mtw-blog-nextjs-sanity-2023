/**
 * PostHog project settings. The project key is public (every visitor's browser
 * sends it), so it lives here. While it is empty nothing is tracked.
 * The Studio's Traffic tab also needs the secret POSTHOG_PERSONAL_API_KEY env var.
 */
export const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY || ''
export const posthogProjectId = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_ID || ''
/** Where events are sent; https://eu.i.posthog.com for an EU account */
export const posthogHost =
  process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com'
/** Where the dashboard and the query API live, e.g. https://us.posthog.com */
export const posthogAppHost = posthogHost.replace(
  '.i.posthog.com',
  '.posthog.com',
)
