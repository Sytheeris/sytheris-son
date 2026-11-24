import { NextRequest } from 'next/server'
import { resolveIfsa } from '@/lib/ifsa'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function GET(req: NextRequest) {
  const s = req.nextUrl.searchParams.get('s') || 'ifa'
  const p = req.nextUrl.searchParams.get('p') || ''
  try {
    const sources = await resolveIfsa(s, p)
    return Response.json({ sources })
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 })
  }
}