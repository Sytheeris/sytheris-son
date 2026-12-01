import { NextRequest } from 'next/server'
import { BASE, UA, xhr } from '@/lib/anizm/client'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('id'))
  const v = Number(req.nextUrl.searchParams.get('v'))
  if (!id || !v) return Response.json({ error: 'id ve v gerekli' }, { status: 400 })

  try {
    const data = (await xhr(`/bolum/${id}/video/${v}`)) as { url?: string; player?: string }
    const player = data.url || data.player
    if (!player) return Response.json({ error: 'oynatici yok' }, { status: 502 })

    const res = await fetch(player, {
      headers: { 'User-Agent': UA, Referer: BASE + '/', Accept: 'text/html,application/xhtml+xml' },
      redirect: 'manual',
      cache: 'no-store',
    })
    const loc = res.headers.get('location')
    const target = loc ? (loc.startsWith('http') ? loc : new URL(loc, player).toString()) : player

    return new Response(null, {
      status: 302,
      headers: { Location: target, 'Cache-Control': 'no-store' },
    })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'cerceve hatasi' }, { status: 502 })
  }
}
