import { NextRequest } from 'next/server'
import { getVideos } from '@/lib/tranimeizle/scrape'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const cache = new Map<string, { at: number; videos: { id: number; name: string }[] }>()
const TTL = 4 * 60 * 1000

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('id'))
  const t = Number(req.nextUrl.searchParams.get('t'))
  if (!id || !t) return Response.json({ error: 'id ve t gerekli' }, { status: 400 })

  const key = id + ':' + t
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return Response.json({ videos: hit.videos })

  try {
    const videos = await getVideos(id, t)
    cache.set(key, { at: Date.now(), videos })
    return Response.json({ videos })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'kaynak hatasi' }, { status: 502 })
  }
}