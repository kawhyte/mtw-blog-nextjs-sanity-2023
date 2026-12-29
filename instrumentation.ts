import type { Instrumentation } from 'next'

/** Sends errors from the server (page data, API routes) to PostHog */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.VERCEL_ENV !== 'production') return

  const { posthogHost, posthogKey } = await import('lib/posthog')
  if (!posthogKey) return

  try {
    const { PostHog } = await import('posthog-node')
    const client = new PostHog(posthogKey, { host: posthogHost })
    await client.captureExceptionImmediate(error, {
      distinctId: 'server',
      properties: {
        // Without the query string, which can hold the preview secret
        $pathname: request.path.split('?')[0],
        route: context.routePath,
        $process_person_profile: false,
      },
    })
  } catch (err) {
    console.error('[posthog] Could not report a server error', err)
  }
}
