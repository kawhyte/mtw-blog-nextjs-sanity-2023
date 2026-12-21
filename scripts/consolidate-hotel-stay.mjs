#!/usr/bin/env node
/**
 * Folds a later hotelReview into an earlier one as a revisit, the way the
 * Lake Tahoe Presidential Suite review was folded into the main Tahoe review.
 *
 * Usage:
 *   node scripts/consolidate-hotel-stay.mjs <keepSlug> <mergeSlug>            (dry run)
 *   node scripts/consolidate-hotel-stay.mjs <keepSlug> <mergeSlug> --confirm  (writes)
 *
 * What it does (with --confirm):
 *  1. Backs up both documents (published + any draft) to backups/.
 *  2. Appends a revisit to the kept review: the later stay's date, room,
 *     Wi-Fi, scores, loved/didn't like, video, tech rating, photos, and its
 *     excerpt + verdict + body text as "What Changed?".
 *  3. Unpublishes the later review: keeps it as a draft marked archived,
 *     then removes the published copy. Nothing is deleted for good.
 *
 * The old URL needs a redirect in next.config.mjs to
 * /hotel/<keepSlug>#revisit-<YYYY-MM-DD>.
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

import { createClient } from '@sanity/client'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const RATING_KEYS = [
  'Location',
  'Bed_Comfort',
  'Service',
  'Value',
  'Room_Cleanliness',
  'Room_Amenities',
  'Internet_Speed',
  'Gym',
  'Pool',
]

const fail = (msg) => {
  console.error(`✗ ${msg}`)
  process.exit(1)
}

const [keepSlug, mergeSlug] = process.argv.slice(2)
const confirm = process.argv.includes('--confirm')
if (!keepSlug || !mergeSlug || keepSlug.startsWith('--'))
  fail(
    'Usage: node scripts/consolidate-hotel-stay.mjs <keepSlug> <mergeSlug> [--confirm]',
  )

const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_API_PROJECT_ID
const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_API_DATASET
const token = process.env.SANITY_API_WRITE_TOKEN
if (!projectId || !dataset || !token)
  fail('Missing Sanity project id, dataset or write token in .env.local')

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: '2023-08-01',
  useCdn: false,
  perspective: 'raw',
})

const key = () => crypto.randomBytes(6).toString('hex')

const bySlug = (slug) =>
  client.fetch(`*[_type == "hotelReview" && slug.current == $slug]`, { slug })

const toBlocks = (value) => {
  if (!value) return []
  if (typeof value === 'string')
    return value
      .split(/\n\s*\n/)
      .filter((p) => p.trim())
      .map((text) => ({
        _key: key(),
        _type: 'block',
        style: 'normal',
        markDefs: [],
        children: [
          { _key: key(), _type: 'span', marks: [], text: text.trim() },
        ],
      }))
  return value
}

const monthYear = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

const main = async () => {
  const [keepDocs, mergeDocs] = await Promise.all([
    bySlug(keepSlug),
    bySlug(mergeSlug),
  ])
  const keep = keepDocs.find((d) => !d._id.startsWith('drafts.'))
  const merge = mergeDocs.find((d) => !d._id.startsWith('drafts.'))
  if (!keep) fail(`No published review with slug ${keepSlug}`)
  if (!merge) fail(`No published review with slug ${mergeSlug}`)
  if (keepDocs.some((d) => d._id.startsWith('drafts.')))
    fail(
      `${keepSlug} has unpublished edits in Studio. Publish or discard them first.`,
    )
  if (mergeDocs.some((d) => d._id.startsWith('drafts.')))
    fail(
      `${mergeSlug} has unpublished edits in Studio. Publish or discard them first.`,
    )
  if (new Date(merge.date) <= new Date(keep.date))
    fail('The review to merge should be the later stay')
  if (
    (keep.revisits ?? []).some(
      (r) => r.visitDate?.slice(0, 10) === merge.date.slice(0, 10),
    )
  )
    fail(`${keepSlug} already has a revisit on ${merge.date.slice(0, 10)}`)

  const refs = await client.fetch(
    `*[references($id) && !(_id in path("drafts.**"))]{_id, _type, title}`,
    { id: merge._id },
  )
  if (refs.length)
    fail(
      `${mergeSlug} is referenced by: ${refs.map((r) => `${r._type} ${r.title ?? r._id}`).join(', ')}`,
    )

  // Photos: hero photos first, then gallery, without repeats
  const seen = new Set()
  const photos = [...(merge.heroPhotos ?? []), ...(merge.gallery ?? [])]
    .filter(
      (p) =>
        p?.asset?._ref && !seen.has(p.asset._ref) && seen.add(p.asset._ref),
    )
    .map(({ _key, ...p }) => ({ ...p, _key: key() }))

  const body = (merge.content ?? []).filter((b) => b._type === 'block')
  const droppedBody = (merge.content ?? []).length - body.length
  const notes = [
    ...toBlocks(merge.excerpt2),
    ...toBlocks(merge.verdict),
    ...body,
  ].map((b) => ({ ...b, _key: key() }))
  if (!notes.length) fail(`${mergeSlug} has no excerpt, verdict or body text`)

  const ratingUpdates = Object.fromEntries(
    RATING_KEYS.filter((k) => typeof merge.hotelRating?.[k] === 'number').map(
      (k) => [k, merge.hotelRating[k]],
    ),
  )

  const roomName = merge.room?.split('|')[0].trim()
  const wifi =
    merge.internetSpeed && keep.internetSpeed
      ? ` Wi-Fi ${keep.internetSpeed} to ${merge.internetSpeed} Mbps.`
      : ''
  const summary = `Back in ${monthYear(merge.date)}${merge.room ? `, this time in the ${merge.room.replace(' | ', ', ')}` : ''}.${wifi}`

  const revisit = {
    _key: key(),
    _type: 'object',
    visitDate: merge.date,
    summary,
    ...(roomName && { headline: `the ${roomName}` }),
    notes,
    ...(photos.length && { photos }),
    ...(merge.room &&
      merge.room !== keep.room && { room: merge.room }),
    ...(typeof merge.internetSpeed === 'number' && {
      internetSpeed: merge.internetSpeed,
    }),
    ...(merge.positives?.length && { positives: merge.positives }),
    ...(merge.negatives?.length && { negatives: merge.negatives }),
    ...(merge.youtube && { youtube: merge.youtube }),
    ...(merge.techRating && { techRating: merge.techRating }),
    ...(Object.keys(ratingUpdates).length && { ratingUpdates }),
  }

  // Studio caps these fields. Stop rather than cut words off mid-way.
  const tooLong = [
    ['summary', revisit.summary, 200],
    ['headline', revisit.headline, 60],
    ['room', revisit.room, 45],
  ].filter(([, v, max]) => v && v.length > max)
  if (tooLong.length)
    fail(
      tooLong
        .map(([f, v, max]) => `revisit ${f} is over ${max} characters: "${v}"`)
        .join('\n'),
    )

  console.log(`Keep:   ${keep.title} (${keep._id}, ${keep.date?.slice(0, 10)})`)
  console.log(
    `Merge:  ${merge.title} (${merge._id}, ${merge.date?.slice(0, 10)})`,
  )
  console.log(`Revisit summary: ${revisit.summary}`)
  console.log(`Headline: ${revisit.headline ?? '(none)'}`)
  console.log(
    `Notes: ${notes.length} blocks · photos: ${photos.length} · loved: ${merge.positives?.length ?? 0} · didn't like: ${merge.negatives?.length ?? 0} · video: ${merge.youtube ? 'yes' : 'no'}`,
  )
  console.log(`Scores: ${JSON.stringify(ratingUpdates)}`)
  if (droppedBody)
    console.log(
      `⚠ ${droppedBody} photo blocks in the body were left out of the notes (the photos are in the revisit gallery if they were in hero/gallery)`,
    )
  console.log(
    `Redirect: /hotel/${mergeSlug} -> /hotel/${keepSlug}#revisit-${merge.date.slice(0, 10)}`,
  )

  if (!confirm) {
    console.log('\nDry run. Re-run with --confirm to back up and write.')
    return
  }

  fs.mkdirSync('backups', { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupFile = path.join(
    'backups',
    `consolidate-${mergeSlug}-into-${keepSlug}-${stamp}.json`,
  )
  fs.writeFileSync(
    backupFile,
    JSON.stringify({ keep: keepDocs, merge: mergeDocs }, null, 2),
  )
  console.log(`✓ Backed up to ${backupFile}`)

  const { _rev, _createdAt, _updatedAt, ...mergeFields } = merge
  await client
    .transaction()
    .patch(keep._id, (p) =>
      p.setIfMissing({ revisits: [] }).append('revisits', [revisit]),
    )
    .createOrReplace({
      ...mergeFields,
      _id: `drafts.${merge._id}`,
      archived: true,
    })
    .delete(merge._id)
    .commit()

  console.log(`✓ Added the revisit to ${keepSlug}`)
  console.log(`✓ Unpublished ${mergeSlug} (kept as an archived draft)`)
}

main().catch((err) => fail(err.message))
