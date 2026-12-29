import { LaunchIcon, RefreshIcon } from '@sanity/icons'
import {
  Box,
  Button,
  Card,
  Container,
  Flex,
  Grid,
  Heading,
  Spinner,
  Stack,
  Text,
  Tooltip,
} from '@sanity/ui'
import type { Traffic, TrafficError } from 'pages/api/traffic'
import { getSecret } from 'plugins/productionUrl/utils'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { type Tool, useClient } from 'sanity'

export type TrafficToolOptions = {
  apiVersion: string
  previewSecretId: `${string}.${string}`
}

const BAR_COLOR = '#2a78d6'
const CHART_HEIGHT = 180

const number = (value: number) => value.toLocaleString('en-US')

const dayLabel = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })

/** The next round number up, so the chart's top line reads cleanly */
function roundUp(value: number) {
  if (value <= 4) return 4
  const power = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 4, 5, 10].map((n) => n * power).find((n) => n >= value)!
}

function change(now: number, before: number, days: number) {
  if (!before) return null
  const percent = Math.round(((now - before) / before) * 100)
  return `${percent > 0 ? '+' : ''}${percent}% vs the ${days} days before`
}

function Total(props: { label: string; value: number; note?: string | null }) {
  return (
    <Card padding={4} radius={3} border>
      <Stack space={3}>
        <Text size={1} muted>
          {props.label}
        </Text>
        <Heading size={3}>{number(props.value)}</Heading>
        {props.note && (
          <Text size={1} muted>
            {props.note}
          </Text>
        )}
      </Stack>
    </Card>
  )
}

function Panel(props: { title: string; children: ReactNode }) {
  return (
    <Card padding={4} radius={3} border>
      <Stack space={4}>
        {/* Not an h2 tag: the site's own h2 color is unreadable in dark mode */}
        <Heading role="heading" aria-level={2} size={1}>
          {props.title}
        </Heading>
        {props.children}
      </Stack>
    </Card>
  )
}

function ViewsChart({ days }: { days: Traffic['days'] }) {
  const top = roundUp(Math.max(...days.map((d) => d.views)))
  return (
    <Stack space={3}>
      <Flex gap={3}>
        <Flex
          direction="column"
          justify="space-between"
          style={{ height: CHART_HEIGHT, margin: '-4px 0' }}
        >
          {[top, top / 2, 0].map((tick) => (
            <Text key={tick} size={0} muted align="right">
              {number(tick)}
            </Text>
          ))}
        </Flex>
        <Card
          flex={1}
          borderTop
          borderBottom
          style={{ height: CHART_HEIGHT, minWidth: 0 }}
        >
          <Flex style={{ height: '100%' }}>
            {days.map((day) => {
              const label = `${dayLabel(day.date)}: ${number(day.views)} page views, ${number(day.visitors)} visitors`
              return (
                <Tooltip
                  key={day.date}
                  content={<Text size={1}>{label}</Text>}
                  placement="top"
                  portal
                >
                  <Flex
                    role="img"
                    aria-label={label}
                    tabIndex={0}
                    flex={1}
                    align="flex-end"
                    justify="center"
                    style={{ height: '100%', padding: '0 1px', minWidth: 0 }}
                  >
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 24,
                        height: `${(day.views / top) * 100}%`,
                        minHeight: day.views ? 2 : 0,
                        background: BAR_COLOR,
                        borderRadius: '4px 4px 0 0',
                      }}
                    />
                  </Flex>
                </Tooltip>
              )
            })}
          </Flex>
        </Card>
      </Flex>
      <Flex justify="space-between">
        <Text size={0} muted>
          {dayLabel(days[0].date)}
        </Text>
        <Text size={0} muted>
          {dayLabel(days[days.length - 1].date)}
        </Text>
      </Flex>
    </Stack>
  )
}

function Rows(props: {
  empty: string
  heading: string
  rows: { key: string; label: ReactNode; value: number }[]
}) {
  if (!props.rows.length) {
    return (
      <Text size={1} muted>
        {props.empty}
      </Text>
    )
  }
  return (
    <Stack space={3}>
      <Flex justify="flex-end">
        <Text size={0} muted>
          {props.heading}
        </Text>
      </Flex>
      {props.rows.map((row) => (
        <Flex key={row.key} gap={4} align="center">
          <Box flex={1} style={{ minWidth: 0 }}>
            <Text size={1} textOverflow="ellipsis">
              {row.label}
            </Text>
          </Box>
          <Text size={1} weight="medium">
            {number(row.value)}
          </Text>
        </Flex>
      ))}
    </Stack>
  )
}

function Report({ data }: { data: Traffic }) {
  const { totals, previous, days } = data
  return (
    <Stack space={4}>
      <Grid columns={[1, 1, 3]} gap={4}>
        <Total
          label="Visitors"
          value={totals.visitors}
          note={change(totals.visitors, previous.visitors, days.length)}
        />
        <Total
          label="Page views"
          value={totals.views}
          note={change(totals.views, previous.views, days.length)}
        />
        <Total label="Errors" value={totals.errors} />
      </Grid>
      <Panel title="Page views per day">
        <ViewsChart days={days} />
      </Panel>
      <Grid columns={[1, 1, 2]} gap={4}>
        <Panel title="Top pages">
          <Rows
            empty="No visits yet"
            heading="Views"
            rows={data.pages.map((page) => ({
              key: page.path,
              label: (
                <a href={page.path} target="_blank" rel="noreferrer">
                  {page.path === '/' ? 'Homepage' : page.path}
                </a>
              ),
              value: page.views,
            }))}
          />
        </Panel>
        <Panel title="Where people came from">
          <Rows
            empty="No visits yet"
            heading="Visitors"
            rows={data.sources.map((source) => ({
              key: source.domain ?? 'direct',
              label:
                source.domain ?? 'Direct (typed the address or a bookmark)',
              value: source.visitors,
            }))}
          />
        </Panel>
      </Grid>
      <Panel title="Latest errors">
        {data.errors.length === 0 ? (
          <Text size={1} muted>
            No errors in these {days.length} days
          </Text>
        ) : (
          <Stack space={4}>
            {data.errors.map((error, i) => (
              <Flex key={i} gap={4} align="center">
                <Stack space={2} flex={1} style={{ minWidth: 0 }}>
                  <Text size={1} weight="medium" textOverflow="ellipsis">
                    <a href={error.url} target="_blank" rel="noreferrer">
                      {error.message}
                    </a>
                  </Text>
                  <Text size={1} muted textOverflow="ellipsis">
                    {error.path ? `On ${error.path}, last ` : 'Last '}
                    seen {dayLabel(error.lastSeen.slice(0, 10))}
                  </Text>
                </Stack>
                <Text size={1} weight="medium">
                  {number(error.count)}×
                </Text>
              </Flex>
            ))}
          </Stack>
        )}
      </Panel>
      <Text size={1} muted>
        No cookies are used, so someone who comes back on another day counts as
        a new visitor. Your own visits aren&apos;t counted in any browser where
        you&apos;ve opened this Studio.
      </Text>
    </Stack>
  )
}

export function TrafficTool({ tool }: { tool: Tool<TrafficToolOptions> }) {
  const { apiVersion, previewSecretId } = tool.options!
  const client = useClient({ apiVersion })
  const [length, setLength] = useState<7 | 30>(30)
  const [data, setData] = useState<Traffic | null>(null)
  const [problem, setProblem] = useState<TrafficError | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0)

  const load = useCallback(
    async (fresh: boolean) => {
      // Switching between 7 and 30 days quickly: only the last answer counts
      const request = ++latest.current
      setLoading(true)
      let next: Traffic | null = null
      let failed: TrafficError | null = null
      try {
        const secret = await getSecret(client, previewSecretId, true)
        const res = await fetch(
          `/api/traffic?days=${length}${fresh ? '&fresh=1' : ''}`,
          {
            headers: { 'x-studio-secret': secret ?? '' },
          },
        )
        const body = await res.json()
        if (res.ok) next = body
        else failed = body
      } catch {
        failed = { error: 'Could not load the numbers. Try again in a minute.' }
      }
      if (request !== latest.current) return
      setData(next)
      setProblem(failed)
      setLoading(false)
    },
    [client, previewSecretId, length],
  )

  useEffect(() => {
    load(false)
  }, [load])

  return (
    <Card height="fill" overflow="auto">
      <Container width={3} padding={4}>
        <Stack space={4}>
          <Flex align="center" gap={2} wrap="wrap">
            <Box style={{ marginRight: 'auto' }}>
              <Heading role="heading" aria-level={1} size={2}>
                Traffic
              </Heading>
            </Box>
            {([7, 30] as const).map((option) => (
              <Button
                key={option}
                mode="bleed"
                selected={length === option}
                text={`${option} days`}
                onClick={() => setLength(option)}
              />
            ))}
            <Button
              mode="bleed"
              icon={RefreshIcon}
              aria-label="Refresh"
              disabled={loading}
              onClick={() => load(true)}
            />
            {data && (
              <Button
                as="a"
                href={data.dashboardUrl}
                target="_blank"
                rel="noreferrer"
                mode="ghost"
                icon={LaunchIcon}
                text="Open PostHog"
              />
            )}
          </Flex>
          {problem && (
            <Card padding={4} radius={3} tone="caution" border>
              <Stack space={3}>
                <Text weight="medium">{problem.error}</Text>
                {problem.needsSetup && (
                  <Text size={1}>
                    Add POSTHOG_PERSONAL_API_KEY in Vercel, then redeploy.
                  </Text>
                )}
              </Stack>
            </Card>
          )}
          {!data && loading && (
            <Flex justify="center" padding={6}>
              <Spinner muted />
            </Flex>
          )}
          {data && (
            <div style={{ opacity: loading ? 0.5 : 1 }}>
              <Report data={data} />
            </div>
          )}
        </Stack>
      </Container>
    </Card>
  )
}
