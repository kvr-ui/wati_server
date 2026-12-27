import type { DripConfig } from './config'
import { cancelDrip, enrollFromTagOutcome } from './enroll'
import type { EnrollResult } from './types'

// What the route managed to pull out of the Bigin payload. Campaign-agnostic: the same extracted
// input is handed to every campaign, and each decides independently whether it applies.
export type TagWebhookInput = {
  phone: string
  name: string
  outcome: string
  callId?: string
  // Whether the payload carried a `Tag` key AT ALL, which is not the same as carrying an empty
  // one. See the tag-removal branch below.
  tagFieldPresent: boolean
  // The tags that were not on the contact last time, comma-joined. Undefined when the payload
  // reports an explicit outcome instead of tags: that is an event, with nothing to compare.
  addedTags?: string
}

// One campaign's decision about one webhook.
//
// Bigin fires on ANY edit to a contact and sends every tag it carries, so the same payload reaches
// every campaign. Each one starts only if its trigger tag was JUST ADDED, and stops once its
// trigger tag is gone.
// That is what makes the campaigns independent: a lead tagged `NR,Intermediate` is a trigger for
// both, and removing one tag ends only that one's chase.
export async function handleTagWebhook(cfg: DripConfig, input: TagWebhookInput): Promise<EnrollResult> {
  const { logTag, envPrefix, id: campaign } = cfg.campaign
  const { phone, name, outcome, callId, tagFieldPresent, addedTags } = input

  // An empty trigger list makes every tag look like "not ours", which would enrol nobody and
  // cancel every running drip on the next tag change — quietly, with clean logs and 200s.
  // Refuse to touch anything until it is configured.
  if (!cfg.triggerTagsConfigured()) {
    console.error(`${logTag} ${envPrefix}TRIGGER_TAGS is empty — refusing to enrol or cancel anything`)
    return { action: 'ignored', phone, campaign, detail: `${envPrefix}TRIGGER_TAGS is not configured` }
  }

  // No tag on the contact. The drip only runs while the lead is STILL marked, and this flow
  // fires on tag removal too — so an empty tag on someone mid-drip means the mark came off and
  // the chase stops. For everyone else there is no active drip and this is a no-op.
  if (!outcome) {
    // "Tag key present but empty" is a real removal. "No Tag key at all" is some other
    // integration talking to this URL, and must not be allowed to silently stop a running drip.
    if (!tagFieldPresent) {
      console.warn(`${logTag} payload carries no Tag field at all — leaving any drip alone`)
      return { action: 'ignored', phone, campaign, detail: 'no Tag field in payload' }
    }
    const stopped = await cancelDrip(cfg, phone, 'tag_removed')
    console.log(`${logTag} contact has no tag — ${stopped ? 'active drip cancelled' : 'nothing to do'}`)
    return {
      action: stopped ? 'cancelled' : 'ignored',
      phone,
      campaign,
      detail: stopped ? 'trigger tag removed, drip stopped' : 'contact has no tag',
    }
  }

  const isTrigger = cfg.isTriggerTag(outcome)
  const stopped = cfg.isStopTag(outcome)
  console.log(
    `${logTag} outcome "${outcome}" -> ${isTrigger ? 'TRIGGER (enrol)' : stopped ? 'STOP tag (ends the chase)' : 'not this campaign (no drip)'}`,
  )

  // The trigger tag was already there before this edit — the lead filled in the website form, or
  // someone changed another field. Nothing new to message about, and any drip already running
  // carries on as it was.
  if (isTrigger && addedTags !== undefined && !cfg.isTriggerTag(addedTags)) {
    console.log(`${logTag} trigger tag was already on the contact — not sending`)
    return { action: 'ignored', phone, campaign, detail: 'trigger tag is not newly added' }
  }

  return enrollFromTagOutcome(cfg, { phone, name, outcome, callId, isTrigger })
}
