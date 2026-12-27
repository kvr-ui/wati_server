// Loads the tags every Bigin contact carries today into `bigin_contact_tags`, so the tag webhook
// can tell a newly added tag from an old one (see lib/contactTags.ts). Reads Bigin, never writes
// to it, and sends no messages.
//
// Run it just BEFORE deploying, then once more straight AFTER, to catch tags changed in between.
// Records already written by a live webhook are newer than this export and are left alone.
//
//   node --env-file=.env scripts/seed-contact-tags.mjs            # preview, writes nothing
//   node --env-file=.env scripts/seed-contact-tags.mjs --apply
import { MongoClient } from 'mongodb'

const apply = process.argv.includes('--apply')
const { MONGODB_URI: uri, ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN } = process.env
const dbName = process.env.MONGODB_DB_NAME || 'focas'
const region = process.env.ZOHO_REGION || 'com'
if (!uri) throw new Error('MONGODB_URI is not set')
if (!ZOHO_CLIENT_ID || !ZOHO_CLIENT_SECRET || !ZOHO_REFRESH_TOKEN) throw new Error('ZOHO_* is not set')

const auth = new URLSearchParams({
  refresh_token: ZOHO_REFRESH_TOKEN,
  client_id: ZOHO_CLIENT_ID,
  client_secret: ZOHO_CLIENT_SECRET,
  grant_type: 'refresh_token',
})
const tokenRes = await fetch(`https://accounts.zoho.${region}/oauth/v2/token?${auth}`, { method: 'POST' })
const { access_token: token, error } = await tokenRes.json()
if (!token) throw new Error(`Bigin token refresh failed: ${tokenRes.status} ${error || ''}`)

const contacts = []
let pageToken
do {
  const query = new URLSearchParams({ fields: 'Phone,Tag', per_page: '200', ...(pageToken ? { page_token: pageToken } : {}) })
  const res = await fetch(`https://www.zohoapis.${region}/bigin/v2/Contacts?${query}`, {
    headers: { Authorization: `Zoho-oauthtoken ${token}` },
  })
  if (res.status === 204) break
  const page = await res.json()
  // Stop rather than save a partial list: a contact missing from it would look brand new.
  if (!res.ok || !Array.isArray(page.data)) throw new Error(`Bigin contacts failed: ${res.status} ${JSON.stringify(page)}`)
  contacts.push(...page.data)
  if (page.info?.more_records && !page.info.next_page_token) throw new Error('Bigin has more contacts but gave no page token')
  pageToken = page.info?.more_records ? page.info.next_page_token : undefined
} while (pageToken)

const counts = {}
for (const c of contacts) for (const t of c.Tag ?? []) counts[t.name] = (counts[t.name] || 0) + 1
console.log(`${contacts.length} Bigin contacts read; contacts per tag:`, counts)

if (!apply) {
  console.log(`Preview only. Add --apply to write to ${dbName}.bigin_contact_tags`)
  process.exit(0)
}

const client = new MongoClient(uri)
await client.connect()
const saved = client.db(dbName).collection('bigin_contact_tags')
const now = new Date()
// Insert the missing ones, then refresh only those last written by this script. Two steps, because
// one upsert filtered on `source` would collide with the records a webhook already owns.
const docs = contacts.map((c) => ({
  _id: String(c.id),
  phone: String(c.Phone ?? '').replace(/\D/g, ''),
  tags: (c.Tag ?? []).map((t) => t.name),
}))
if (docs.length) {
  const result = await saved.bulkWrite(docs.flatMap(({ _id, ...fields }) => [
    { updateOne: { filter: { _id }, update: { $setOnInsert: { ...fields, source: 'seed', updatedAt: now } }, upsert: true } },
    { updateOne: { filter: { _id, source: 'seed' }, update: { $set: { ...fields, updatedAt: now } } } },
  ]))
  console.log(`added ${result.upsertedCount}; ${dbName}.bigin_contact_tags now holds ${await saved.countDocuments()}`)
}
await client.close()
