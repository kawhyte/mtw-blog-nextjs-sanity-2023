#!/usr/bin/env node
/**
 * Swaps ONE content block of an unpublished guide draft for a list of new
 * blocks. Every other block, photo and field is left alone, so it is safe on a
 * draft that is already being edited in Studio. Never publishes.
 *
 * Usage: node scripts/replace-guide-block.mjs <payload.json> [--live]
 *        (dry run without --live)
 *
 * Payload: { draftId: "drafts.…", replaceKey: "<_key>", blocks: [...] }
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
const live = process.argv.includes('--live')
if (!file || !fs.existsSync(file))
  fail('Usage: node scripts/replace-guide-block.mjs <payload.json> [--live]')

const { draftId, replaceKey, blocks } = JSON.parse(fs.readFileSync(file, 'utf8'))
if (!draftId?.startsWith('drafts.')) fail('draftId must start with "drafts."')
if (!replaceKey || !Array.isArray(blocks) || !blocks.length)
  fail('replaceKey and a non-empty blocks array are required')

const token = process.env.SANITY_API_WRITE_TOKEN
if (!token) fail('Missing SANITY_API_WRITE_TOKEN in .env.local')

const client = createClient({
  projectId:
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_API_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_API_DATASET,
  apiVersion: '2023-05-03',
  token,
  useCdn: false,
})

const doc = await client.getDocument(draftId)
if (!doc) fail(`Draft not found: ${draftId}`)
const index = doc.content?.findIndex((b) => b._key === replaceKey) ?? -1
if (index < 0) fail(`Block "${replaceKey}" is not in the draft (already replaced?)`)

const taken = new Set(doc.content.map((b) => b._key))
const clash = blocks.find((b) => !b._key || taken.has(b._key))
if (clash) fail(`Missing or duplicate _key: ${clash._key}`)

console.log(`${doc.title}\nBlock ${index} to be replaced:`)
console.log(JSON.stringify(doc.content[index], null, 2))
console.log(`New blocks: ${blocks.length}, total ${doc.content.length} → ${doc.content.length - 1 + blocks.length}`)

if (!live) {
  console.log('Dry run. Add --live to save.')
  process.exit(0)
}

fs.mkdirSync('backups', { recursive: true })
const backup = `backups/${draftId}-${Date.now()}.json`
fs.writeFileSync(backup, JSON.stringify(doc, null, 2))

const res = await client
  .patch(draftId)
  .ifRevisionId(doc._rev)
  .insert('replace', `content[_key=="${replaceKey}"]`, blocks)
  .commit()
console.log(`✓ Draft saved, ${res.content.length} blocks. Backup: ${backup}`)
