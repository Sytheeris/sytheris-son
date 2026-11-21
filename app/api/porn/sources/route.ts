import { resolveSources, type Src } from '@/lib/porn'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams
  const path = (sp.get('p') || '').trim()
  const src = ((sp.get('src') || 'xv') as Src)

  if (!path || !/^\/[a-z0-9_\-./?=&]+$/i.test(path)) {
    return Response.json({ sources: [], error: 'yol yok' }, { status: 400 })
  }

  try {
    const sources = await resolveSources(src, path)
    if (!sources.length) return Response.json({ sources: [], error: 'Kaynak cozulemedi.' }, { status: 502 })
    return Response.json({ sources })
  } catch (err) {
    return Response.json({ sources: [], error: err instanceof Error ? err.message : 'hata' }, { status: 502 })
  }
}