import { runDripCron } from '@/lib/dripCronRoute'
import { mylaporeConfig } from '@/mylaporedrip'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  return runDripCron(mylaporeConfig, request)
}

// Allowed so the run can be inspected with a plain curl during setup.
export async function GET(request: Request) {
  return runDripCron(mylaporeConfig, request)
}
