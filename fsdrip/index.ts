// FS DRIP, bound to the shared engine in dripcore/.
// Structurally identical to kitdrip/index.ts — only the descriptor differs.

import { makeDripConfig } from '@/dripcore/config'
import { cancelDrip as cancel } from '@/dripcore/enroll'
import { runDripBatch, sweepStaleClaims } from '@/dripcore/runner'
import { handleTagWebhook, type TagWebhookInput } from '@/dripcore/webhook'
import type { DripCancelReason } from '@/dripcore/types'
import { FS_CAMPAIGN } from './campaign'

export { FS_CAMPAIGN }

export const fsConfig = makeDripConfig(FS_CAMPAIGN)

export function handleFsWebhook(input: TagWebhookInput) {
  return handleTagWebhook(fsConfig, input)
}

export function cancelFsDrip(phone: string, reason: DripCancelReason) {
  return cancel(fsConfig, phone, reason)
}

export function runFsDripBatch(options: { dryRun?: boolean } = {}) {
  return runDripBatch(fsConfig, options)
}

export function sweepStaleFsDripClaims() {
  return sweepStaleClaims(fsConfig)
}
