import { NextRequest } from 'next/server'
import { xhr } from '@/lib/anizm/client'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('id'))
  const t = Number(req.nextUrl.searchParams.get('t'))
  if (!id || !t) return Response.json({ error: 'id ve t gerekli' }, { status: 400 })
  try {
    const data = (await xhr(`/bolum/${id}/cevirmen/${t}`)) as { success?: boolean; videos?: unknown }
    if (!data.success || !Array.isArray(data.videos)) return Response.json({ error: 'kaynak yok' }, { status: 502 })
    return Response.json({ videos: data.videos })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'hata' }, { status: 502 })
  }
}
