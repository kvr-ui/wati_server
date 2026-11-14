import type { DripCampaign } from '@/dripcore/campaign'

// MYLAPORE DRIP — sends the F2F Mylapore message to leads tagged `F2F - Mylapore`.
//
// Independent of every other campaign: Bigin sends all of a contact's tags, so a lead carrying
// this one and another trigger tag enrols in both.
export const MYLAPORE_CAMPAIGN: DripCampaign = {
  id: 'mylapore',
  collection: 'mylapore_drip',
  envPrefix: 'MYLAPORE_DRIP_',
  logTag: '[MYLAPORE DRIP]',
}
