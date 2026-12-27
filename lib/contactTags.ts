import { getDb } from './mongodb'

// The tags each Bigin contact carried the last time we heard about it.
//
// Bigin's webhook fires on ANY edit to a contact, not only on a tag change, and always sends every
// tag the contact carries. A lead tagged NR in June who fills in the website form in December
// therefore arrives as "NR" again. Only a comparison with the previous tags can tell a tag that was
// just added from one that has been sitting there for months.
//
// Existing contacts are loaded by scripts/seed-contact-tags.mjs. A contact with no record here is
// taken to be new, so all of its tags count as just added.
const COLLECTION = 'bigin_contact_tags'

type ContactTagsDoc = {
  // The Bigin contact id, because the phone on a contact can be edited. `phone:<digits>` for a
  // payload that carries no id.
  _id: string
  phone: string
  tags: string[]
  source: 'webhook' | 'seed'
  updatedAt: Date
}

export type TagChange = {
  added: string[]
  // Puts the previous tags back. For a webhook that failed part-way: Zoho retries it, and the retry
  // must still see the tag as newly added or the lead would never get their message.
  undo: () => Promise<void>
}

const key = (tag: string) => tag.trim().toLowerCase()

export async function recordContactTags(contactId: string | undefined, phone: string, tags: string[]): Promise<TagChange> {
  const contacts = (await getDb()).collection<ContactTagsDoc>(COLLECTION)
  const _id = contactId || `phone:${phone}`
  const updatedAt = new Date()

  // One atomic swap, so of two simultaneous webhooks only the first sees the tag as new.
  const swap = () => contacts.findOneAndUpdate(
    { _id },
    { $set: { phone, tags, source: 'webhook' as const, updatedAt } },
    { upsert: true, returnDocument: 'before' },
  )
  // Two first-ever webhooks can both try to insert; the loser retries and finds the winner's record.
  const previous = await swap().catch((error) => {
    if (error?.code === 11000) return swap()
    throw error
  })

  const had = new Set((previous?.tags ?? []).map(key))
  return {
    added: tags.filter((tag) => !had.has(key(tag))),
    undo: async () => {
      // Matched on updatedAt so a newer webhook's tags are never overwritten.
      if (previous) await contacts.replaceOne({ _id, updatedAt }, previous)
      else await contacts.deleteOne({ _id, updatedAt })
    },
  }
}
