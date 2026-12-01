import { NextRequest } from 'next/server'
import { resolveEpisode } from '@/lib/tranimeizle/resolve'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const title = req.nextUrl.searchParams.get('title') || ''
  const n = Number(req.nextUrl.searchParams.get('n')) || 1
  const total = Number(req.nextUrl.searchParams.get('total')) || 0
  if (title.trim().length < 3) return Response.json({ error: 'title gerekli' }, { status: 400 })
  try {
    const hit = await resolveEpisode(title.toLowerCase(), [title], n, total)
    return Response.json({ hit })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'hata' }, { status: 502 })
  }
}