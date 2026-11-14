import type { DripCampaign } from '@/dripcore/campaign'

// FS DRIP — sends the FS message to leads tagged `FS`.
//
// Independent of every other campaign: Bigin sends all of a contact's tags, so a lead carrying
// this one and another trigger tag enrols in both. Matching is whole-tag, so `FS - PAID` is not
// a trigger.
export const FS_CAMPAIGN: DripCampaign = {
  id: 'fs',
  collection: 'fs_drip',
  envPrefix: 'FS_DRIP_',
  logTag: '[FS DRIP]',
}
