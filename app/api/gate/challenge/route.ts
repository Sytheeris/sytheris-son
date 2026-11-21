import { issueChallenge } from '@/lib/pow'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

export async function GET() {
  return Response.json(await issueChallenge(), { headers: { 'Cache-Control': 'no-store' } })
}