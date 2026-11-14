import { runDripCron } from '@/lib/dripCronRoute'
import { fsConfig } from '@/fsdrip'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  return runDripCron(fsConfig, request)
}

// Allowed so the run can be inspected with a plain curl during setup.
export async function GET(request: Request) {
  return runDripCron(fsConfig, request)
}
