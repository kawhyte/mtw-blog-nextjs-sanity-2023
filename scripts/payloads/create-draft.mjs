// One-off: creates the draft in the JSON file. Fails if it already exists. Never publishes.
import fs from 'node:fs'
import { createClient } from '@sanity/client'
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
const doc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
if (!doc._id?.startsWith('drafts.')) throw new Error('drafts only')
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_API_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_API_DATASET,
  apiVersion: '2023-05-03', token: process.env.SANITY_API_WRITE_TOKEN, useCdn: false,
})
const same = await client.fetch('*[_type=="cruiseReview" && shipName==$s]._id', { s: doc.shipName })
if (same.length) throw new Error('Already exists: ' + same)
console.log((await client.create(doc))._id)
