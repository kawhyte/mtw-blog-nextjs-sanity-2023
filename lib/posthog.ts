/**
 * PostHog project settings. The project key is public (every visitor's browser
 * sends it), so it lives here.
 * The Studio's Traffic tab also needs the secret POSTHOG_PERSONAL_API_KEY env var.
 */
export const posthogKey =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ||
  'phc_AxTAkBKGHU9pthZF4KJynRVGgQJVFAN7vLvJner2Dvx7'
export const posthogProjectId =
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_ID || '854771'
/** Where events are sent; https://eu.i.posthog.com for an EU account */
export const posthogHost =
  process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com'
/** Where the dashboard and the query API live, e.g. https://us.posthog.com */
export const posthogAppHost = posthogHost.replace(
  '.i.posthog.com',
  '.posthog.com',
)
