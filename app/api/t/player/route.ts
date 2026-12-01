import { NextRequest } from 'next/server'
import { getPlayer } from '@/lib/tranimeizle/scrape'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('id'))
  const v = Number(req.nextUrl.searchParams.get('v'))
  if (!id || !v) return Response.json({ error: 'id ve v gerekli' }, { status: 400 })
  try {
    return Response.json(await getPlayer(id, v))
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'oynatici hatasi' }, { status: 502 })
  }
}