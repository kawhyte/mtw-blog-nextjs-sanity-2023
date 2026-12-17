import { Badge, Card, Flex, Stack, Text } from '@sanity/ui'
import type { NumberInputProps, ObjectInputProps } from 'sanity'
import { useFormValue } from 'sanity'

import {
  guideEntry,
  guideLine,
  HOTEL_TIER_LABELS,
  isHotelTier,
} from '../lib/hotelTierGuide'
import { poolExpectedReason } from '../lib/poolExpected'

/** The hotel's tier, from the review's Hotel Category field */
function useTier() {
  const category = useFormValue(['category'])
  return isHotelTier(category) ? category : undefined
}

/** Note at the top of Hotel Ratings saying which tier the guide follows */
export function TierGuideObjectInput(props: ObjectInputProps) {
  const tier = useTier()
  const label = tier && HOTEL_TIER_LABELS[tier]
  return (
    <Stack space={4}>
      <Card padding={3} radius={2} tone="primary" border>
        <Text size={1}>
          {label ? (
            <>
              <strong>Scoring as a {label} hotel.</strong> Compare it with other{' '}
              {label} hotels, not with every hotel. Cleanliness and Internet use
              the same bar for every tier. 0 still means missing or broken.
            </>
          ) : (
            'Pick a Hotel Category in Overview to see the scoring guide for that tier.'
          )}
        </Text>
      </Card>
      {props.renderDefault(props)}
    </Stack>
  )
}

/** Whether a 0 for Gym or Pool lowers the score, worked out automatically */
function useMissingNote(key: string): string | undefined {
  const title = useFormValue(['title'])
  const location = useFormValue(['location'])
  if (key === 'Gym') return 'No gym (0) always lowers the overall score.'
  if (key !== 'Pool') return undefined
  const reason = poolExpectedReason({
    title: typeof title === 'string' ? title : undefined,
    location: typeof location === 'string' ? location : undefined,
  })
  return reason
    ? `Pool expected here (${reason}): no pool (0) lowers the overall score.`
    : 'No pool expected here: no pool (0) is left out of the score.'
}

/** A rating field with what a 10 and a 7 look like for the hotel's tier */
export function TierGuideRatingInput(props: NumberInputProps) {
  const tier = useTier()
  const key = String(props.path[props.path.length - 1])
  const missingNote = useMissingNote(key)
  const entry = guideEntry(key)
  if (!tier || !entry)
    return missingNote ? (
      <Stack space={3}>
        {props.renderDefault(props)}
        <Text size={1} muted>
          {missingNote}
        </Text>
      </Stack>
    ) : (
      props.renderDefault(props)
    )
  const line = guideLine(entry, tier)
  return (
    <Stack space={3}>
      {props.renderDefault(props)}
      {missingNote && (
        <Text size={1} muted>
          {missingNote}
        </Text>
      )}
      <Flex gap={2} align="flex-start">
        <Badge tone={line.same ? 'default' : 'primary'} fontSize={0}>
          {line.same ? 'Every tier' : HOTEL_TIER_LABELS[tier]}
        </Badge>
        <Text size={1} muted>
          <strong>10</strong> {line.ten}. <strong>7</strong> {line.seven}.
        </Text>
      </Flex>
    </Stack>
  )
}
