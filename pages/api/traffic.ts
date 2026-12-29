import { posthogAppHost, posthogKey, posthogProjectId } from 'lib/posthog'
import { apiVersion, dataset, previewSecretId, projectId } from 'lib/sanity.api'
import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from 'next-sanity'
import { getSecret } from 'plugins/productionUrl/utils'

export const config = { maxDuration: 60 }

export type Traffic = {
  days: { date: string; views: number; visitors: number }[]
  totals: { views: number; visitors: number; errors: number }
  /** The same number of days before that */
  previous: { views: number; visitors: number }
  pages: { path: string; views: number; visitors: number }[]
  /** domain is null when they typed the address or used a bookmark */
  sources: { domain: string | null; visitors: number }[]
  errors: {
    message: string
    path: string | null
    count: number
    lastSeen: string
    url: string
  }[]
  dashboardUrl: string
}

export type TrafficError = { error: string; needsSetup?: boolean }

async function query(hogql: string, fresh: boolean): Promise<any[][]> {
  const res = await fetch(
    `${posthogAppHost}/api/projects/${posthogProjectId}/query/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`,
      },
      body: JSON.stringify({
        query: { kind: 'HogQLQuery', query: hogql },
        // PostHog reuses recent answers unless told not to
        refresh: fresh ? 'force_blocking' : 'blocking',
      }),
      signal: AbortSignal.timeout(45000),
    },
  )
  if (!res.ok) {
    throw new Error(`PostHog answered ${res.status}: ${await res.text()}`)
  }
  return (await res.json()).results ?? []
}

/** PostHog returns list properties as arrays or as JSON text */
function firstOf(value: unknown): string {
  let list = value
  if (typeof value === 'string') {
    try {
      list = JSON.parse(value)
    } catch {
      return value
    }
  }
  return String((Array.isArray(list) ? list[0] : list) ?? '')
}

const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400000)
    .toISOString()
    .slice(0, 10)

const sum = (rows: { views: number; visitors: number }[]) => ({
  views: rows.reduce((total, r) => total + r.views, 0),
  visitors: rows.reduce((total, r) => total + r.visitors, 0),
})

async function isFromStudio(req: NextApiRequest): Promise<boolean> {
  const given = req.headers['x-studio-secret']
  const token =
    process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN
  if (!given || !token) return false
  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
  })
  return given === (await getSecret(client, previewSecretId))
}

/** The numbers for the Studio's Traffic tab, only for people signed in there */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Traffic | TrafficError>,
) {
  res.setHeader('Cache-Control', 'private, no-store')
  const length = req.query.days === '7' ? 7 : 30
  const fresh = req.query.fresh === '1'

  try {
    if (!(await isFromStudio(req))) {
      return res.status(401).json({ error: 'Sign in to the Studio first' })
    }
    if (
      !posthogKey ||
      !posthogProjectId ||
      !process.env.POSTHOG_PERSONAL_API_KEY
    ) {
      return res
        .status(503)
        .json({ error: 'PostHog is not connected yet', needsSetup: true })
    }

    const since = (days: number) =>
      `timestamp >= toStartOfDay(now() - interval ${days - 1} day)`
    const views = `event = '$pageview' and ${since(length)}`
    const [dayRows, pageRows, sourceRows, errorRows, errorTotal] =
      await Promise.all([
        query(
          `select toString(toDate(timestamp)) as day, count(), count(distinct person_id) from events where event = '$pageview' and ${since(length * 2)} group by day order by day limit 100`,
          fresh,
        ),
        query(
          `select properties.$pathname as path, count() as views, count(distinct person_id) from events where ${views} group by path order by views desc limit 10`,
          fresh,
        ),
        query(
          `select properties.$referring_domain as source, count(distinct person_id) as visitors from events where ${views} and coalesce(properties.$referring_domain, '') not like '%meetthewhytes.com' group by source order by visitors desc limit 10`,
          fresh,
        ),
        query(
          `select properties.$exception_issue_id as issue, any(properties.$exception_types), any(properties.$exception_values), any(properties.$pathname), count() as times, toString(max(timestamp)) from events where event = '$exception' and ${since(length)} group by issue order by max(timestamp) desc limit 10`,
          fresh,
        ),
        query(
          `select count() from events where event = '$exception' and ${since(length)}`,
          fresh,
        ),
      ])

    const byDay = new Map(
      dayRows.map(([date, v, u]) => [
        date as string,
        { views: v, visitors: u },
      ]),
    )
    // PostHog's days follow the project's time zone, so its newest day can be
    // one behind or ahead of the server's
    const utcToday = new Date().toISOString().slice(0, 10)
    const newest = dayRows.at(-1)?.[0] as string | undefined
    const last = newest && newest >= addDays(utcToday, -1) ? newest : utcToday
    const all = Array.from({ length: length * 2 }, (_, i) => {
      const date = addDays(last, i - length * 2 + 1)
      return { date, ...(byDay.get(date) ?? { views: 0, visitors: 0 }) }
    })
    const days = all.slice(length)
    const project = `${posthogAppHost}/project/${posthogProjectId}`

    return res.status(200).json({
      days,
      totals: { ...sum(days), errors: errorTotal[0]?.[0] ?? 0 },
      previous: sum(all.slice(0, length)),
      pages: pageRows.map(([path, v, u]) => ({
        path: path ?? '/',
        views: v,
        visitors: u,
      })),
      sources: sourceRows.map(([domain, visitors]) => ({
        domain: domain && domain !== '$direct' ? domain : null,
        visitors,
      })),
      errors: errorRows.map(
        ([issue, types, values, path, count, lastSeen]) => ({
          message:
            [firstOf(types), firstOf(values)].filter(Boolean).join(': ') ||
            'Unknown error',
          path: path || null,
          count,
          lastSeen,
          url: issue
            ? `${project}/error_tracking/${issue}`
            : `${project}/error_tracking`,
        }),
      ),
      dashboardUrl: `${project}/web`,
    })
  } catch (err) {
    console.error('[traffic]', err)
    return res.status(502).json({
      error: 'Could not get the numbers from PostHog. Try again in a minute.',
    })
  }
}
