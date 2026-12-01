import { NextRequest } from 'next/server'
import { parseEpisode } from '@/lib/tranimeizle/scrape'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') || ''
  if (!/^[a-z0-9-]{2,160}$/.test(slug)) return Response.json({ error: 'slug gecersiz' }, { status: 400 })
  try {
    const data = await parseEpisode(slug)
    return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=300' } })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'hata' }, { status: 502 })
  }
}