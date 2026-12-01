import { NextRequest } from 'next/server'
import { HEADERS, getPlayer, via } from '@/lib/tranimeizle/scrape'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('id'))
  const v = Number(req.nextUrl.searchParams.get('v'))
  if (!id || !v) return Response.json({ error: 'id ve v gerekli' }, { status: 400 })

  try {
    const { player } = await getPlayer(id, v)
    const res = await fetch(via(player, true), { headers: HEADERS, redirect: 'manual', cache: 'no-store' })
    const loc = res.headers.get('location')
    if (!loc) return Response.json({ error: 'yonlendirme yok' }, { status: 502 })
    const target = loc.startsWith('http') ? loc : new URL(loc, player).toString()
    return new Response(null, {
      status: 302,
      headers: { Location: target, 'Cache-Control': 'no-store' },
    })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'cerceve hatasi' }, { status: 502 })
  }
}