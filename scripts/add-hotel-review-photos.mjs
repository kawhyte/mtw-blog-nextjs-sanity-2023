#!/usr/bin/env node
/**
 * Uploads photos to an existing hotelReview DRAFT and sets its heroPhotos and gallery.
 *
 * Usage:
 *   node scripts/add-hotel-review-photos.mjs <photos.json>            (dry run)
 *   node scripts/add-hotel-review-photos.mjs <photos.json> --confirm  (uploads + patches the draft)
 *
 * photos.json: { draftId, dir, hero: [photo], gallery: [photo] }
 * photo: { file, alt, category, caption? }  (file is relative to dir)
 *
 * Replaces heroPhotos and gallery on the draft. Never publishes.
 */

import fs from 'node:fs'
import path from 'node:path'

import { createClient } from '@sanity/client'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const CATEGORIES = [
  'bedroom',
  'bathroom',
  'living-area',
  'kitchen-coffee',
  'view',
  'pool-fitness',
  'other',
]

const fail = (msg) => {
  console.error(`✗ ${msg}`)
  process.exit(1)
}

const file = process.argv[2]
const confirm = process.argv.includes('--confirm')
if (!file)
  fail(
    'Usage: node scripts/add-hotel-review-photos.mjs <photos.json> [--confirm]',
  )

const cfg = JSON.parse(fs.readFileSync(file, 'utf8'))
if (!cfg.draftId?.startsWith('drafts.')) fail('draftId must be a drafts.* id')
if ((cfg.hero ?? []).length > 5) fail('heroPhotos takes at most 5 photos')

const all = [...(cfg.hero ?? []), ...(cfg.gallery ?? [])]
const errors = []
for (const p of all) {
  if (!fs.existsSync(path.join(cfg.dir, p.file)))
    errors.push(`missing file: ${p.file}`)
  if (!p.alt) errors.push(`${p.file}: alt is required`)
  if (!CATEGORIES.includes(p.category))
    errors.push(`${p.file}: bad category "${p.category}"`)
}
if (errors.length) {
  errors.forEach((e) => console.error(`✗ ${e}`))
  process.exit(1)
}

console.log(
  `${confirm ? 'Uploading' : 'Dry run'}: ${cfg.hero.length} hero + ${cfg.gallery.length} gallery photos → ${cfg.draftId}`,
)
if (!confirm) {
  all.forEach((p) => console.log(`  [${p.category}] ${p.file}: ${p.alt}`))
  console.log('\nNothing uploaded. Re-run with --confirm.')
  process.exit(0)
}

const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_API_PROJECT_ID
const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_API_DATASET
const token = process.env.SANITY_API_WRITE_TOKEN
if (!projectId || !dataset || !token)
  fail('Missing Sanity settings in .env.local')
const client = createClient({
  projectId,
  dataset,
  apiVersion: '2023-05-03',
  token,
  useCdn: false,
})

const draft = await client.getDocument(cfg.draftId)
if (!draft) fail(`Draft not found: ${cfg.draftId}`)

let n = 0
const toItem = async (p) => {
  const asset = await client.assets.upload(
    'image',
    fs.createReadStream(path.join(cfg.dir, p.file)),
    {
      filename: p.file,
    },
  )
  console.log(`  ✓ ${p.file}`)
  return {
    _type: 'image',
    _key: `ph${Date.now().toString(36)}${++n}`,
    asset: { _type: 'reference', _ref: asset._id },
    alt: p.alt,
    category: p.category,
    ...(p.caption && { caption: p.caption }),
  }
}

const heroPhotos = []
for (const p of cfg.hero) heroPhotos.push(await toItem(p))
const gallery = []
for (const p of cfg.gallery) gallery.push(await toItem(p))

await client.patch(cfg.draftId).set({ heroPhotos, gallery }).commit()
console.log(
  `✓ Draft updated: ${heroPhotos.length} hero, ${gallery.length} gallery photos`,
)
