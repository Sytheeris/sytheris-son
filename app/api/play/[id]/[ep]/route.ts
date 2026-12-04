import { NextResponse } from 'next/server'
import { sign } from '@/lib/hmac'
import { resolveSource } from '@/lib/anizm/resolve'
import { kvGet } from '@/lib/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const token = (url: string, ref: string) => Buffer.from(url + '\n' + ref).toString('base64url')

export async function GET(req: Request, ctx: { params: Promise<{ id: string; ep: string }> }) {
  const { id, ep } = await ctx.params
  const animeId = Number(id)
  const episode = Number(ep)
  const debug = new URL(req.url).searchParams.get('debug') === '1'

  const src = await resolveSource(animeId, episode, debug)
  if (!src) return NextResponse.json({ error: 'Kaynak bulunamadi' }, { status: 502 })

  if (debug) return NextResponse.json(src)

  const sub = await kvGet<string>('sub:' + animeId + ':' + episode)

  return NextResponse.json({
    hls: sign('p/' + token(src.url, src.referer)),
    sub: sub ? '/api/sub/' + animeId + '/' + episode : null,
    source: src.source,
    kind: src.kind,
  })
}