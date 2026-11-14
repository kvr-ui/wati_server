// MYLAPORE DRIP, bound to the shared engine in dripcore/.
// Structurally identical to kitdrip/index.ts — only the descriptor differs.

import { makeDripConfig } from '@/dripcore/config'
import { cancelDrip as cancel } from '@/dripcore/enroll'
import { runDripBatch, sweepStaleClaims } from '@/dripcore/runner'
import { handleTagWebhook, type TagWebhookInput } from '@/dripcore/webhook'
import type { DripCancelReason } from '@/dripcore/types'
import { MYLAPORE_CAMPAIGN } from './campaign'

export { MYLAPORE_CAMPAIGN }

export const mylaporeConfig = makeDripConfig(MYLAPORE_CAMPAIGN)

export function handleMylaporeWebhook(input: TagWebhookInput) {
  return handleTagWebhook(mylaporeConfig, input)
}

export function cancelMylaporeDrip(phone: string, reason: DripCancelReason) {
  return cancel(mylaporeConfig, phone, reason)
}

export function runMylaporeDripBatch(options: { dryRun?: boolean } = {}) {
  return runDripBatch(mylaporeConfig, options)
}

export function sweepStaleMylaporeDripClaims() {
  return sweepStaleClaims(mylaporeConfig)
}
