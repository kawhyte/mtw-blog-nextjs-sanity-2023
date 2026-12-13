#!/usr/bin/env node
/**
 * Creates or updates an UNPUBLISHED hotelReview draft in Sanity from a JSON payload.
 *
 * Usage:
 *   node scripts/create-hotel-review-draft.mjs <payload.json>            (dry run)
 *   node scripts/create-hotel-review-draft.mjs <payload.json> --confirm  (writes the draft)
 *
 * Writes to a deterministic draft ID (drafts.hotelReview-<slug>) so re-runs update
 * the same draft instead of duplicating. Never publishes. Photos are added in Studio.
 */

import fs from 'node:fs'

import { createClient } from '@sanity/client'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const fail = (msg) => {
  console.error(`✗ ${msg}`)
  process.exit(1)
}

const file = process.argv[2]
const confirm = process.argv.includes('--confirm')
if (!file)
  fail(
    'Usage: node scripts/create-hotel-review-draft.mjs <payload.json> [--confirm]',
  )
if (!fs.existsSync(file)) fail(`File not found: ${file}`)

let p
try {
  p = JSON.parse(fs.readFileSync(file, 'utf8'))
} catch (e) {
  fail(`Invalid JSON in ${file}: ${e.message}`)
}

// ── Validation ────────────────────────────────────────────────────────────
const RATING_KEYS = [
  'Location',
  'Bed_Comfort',
  'Service',
  'Room_Cleanliness',
  'Value',
  'Room_Amenities',
  'Internet_Speed',
  'Gym',
  'Pool',
]
const errors = []
for (const f of ['title', 'slug', 'date', 'location', 'category'])
  if (!p[f]) errors.push(`${f} is required`)
if (p.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug))
  errors.push(`slug "${p.slug}" must be lowercase-hyphenated`)
if (!['luxury', 'mid-scale', 'economy'].includes(p.category))
  errors.push(`category "${p.category}" is not luxury, mid-scale or economy`)
if (p.room && p.room.length > 45)
  errors.push(`room is ${p.room.length} chars (max 45)`)
for (const k of RATING_KEYS) {
  const v = p.hotelRating?.[k]
  if (typeof v !== 'number' || v < 0 || v > 10)
    errors.push(`hotelRating.${k} must be 0 to 10`)
}
if (!p.positives?.length) errors.push('at least one positive is required')
if (!Array.isArray(p.content) || !p.content.length)
  errors.push('content must be non-empty')
if (p.seoExcerpt && (p.seoExcerpt.length < 120 || p.seoExcerpt.length > 155))
  console.warn(
    `! seoExcerpt is ${p.seoExcerpt.length} chars (120 to 155 ideal)`,
  )
if (errors.length) {
  errors.forEach((e) => console.error(`✗ ${e}`))
  process.exit(1)
}

// ── Backfill _key on every nested object ──────────────────────────────────
let n = 0
const withKeys = (node) => {
  if (Array.isArray(node)) return node.map(withKeys)
  if (node && typeof node === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(node)) out[k] = withKeys(v)
    if (out._type && !out._key) out._key = `hr${Date.now().toString(36)}${++n}`
    return out
  }
  return node
}

const OPTIONAL = [
  'room',
  'lounge',
  'breakfast',
  'priceTier',
  'bestFor',
  'wouldReturn',
  'roomAmenities',
  'techRating',
  'seoExcerpt',
  'verdictHeadline',
  'positives',
  'negatives',
  'tags',
  'youtube',
]
const doc = {
  _id: `drafts.hotelReview-${p.slug}`,
  _type: 'hotelReview',
  title: p.title.trim(),
  slug: { _type: 'slug', current: p.slug },
  date: new Date(p.date).toISOString(),
  location: p.location,
  category: p.category,
  hotelRating: { _type: 'hotelRating', ...p.hotelRating },
  content: withKeys(p.content),
  ...(p.verdict && { verdict: withKeys(p.verdict) }),
  ...(p.tip && { tip: withKeys(p.tip) }),
  ...Object.fromEntries(
    OPTIONAL.filter((k) => p[k] != null).map((k) => [k, p[k]]),
  ),
}

console.log(`${confirm ? 'Writing' : 'Dry run'}: ${doc._id}`)
console.log(`  Title:    ${doc.title}`)
console.log(`  Location: ${doc.location} · ${doc.category} · ${doc.room ?? ''}`)
console.log(
  `  Ratings:  ${RATING_KEYS.map((k) => `${k}=${doc.hotelRating[k]}`).join(', ')}`,
)
console.log(
  `  Blocks:   ${doc.content.length} · positives ${doc.positives?.length ?? 0} · negatives ${doc.negatives?.length ?? 0}`,
)
if (!confirm) {
  console.log('\nNothing written. Re-run with --confirm to save the draft.')
  process.exit(0)
}

// ── Write to Sanity ───────────────────────────────────────────────────────
const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_API_PROJECT_ID
const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_API_DATASET
const token = process.env.SANITY_API_WRITE_TOKEN
if (!projectId || !dataset)
  fail('Missing Sanity project ID / dataset in .env.local')
if (!token) fail('Missing SANITY_API_WRITE_TOKEN in .env.local')

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2023-05-03',
  token,
  useCdn: false,
})

try {
  const published = await client.fetch(
    '*[_type == "hotelReview" && slug.current == $s && !(_id in path("drafts.**"))][0]._id',
    { s: p.slug },
  )
  if (published)
    fail(
      `A published hotelReview already uses slug "${p.slug}" (${published}). Change the slug.`,
    )
  const res = await client.createOrReplace(doc)
  console.log(`✓ Draft saved: ${res._id}`)
  console.log(
    `  Studio: http://localhost:3000/studio/desk/hotelReview;hotelReview-${p.slug}`,
  )
} catch (e) {
  fail(`Sanity write failed: ${e.message}`)
}
