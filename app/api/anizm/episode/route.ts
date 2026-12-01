import { NextRequest } from 'next/server'
import { BASE, H } from '@/lib/anizm/client'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') || ''
  if (!/^[a-z0-9-]{2,200}$/.test(slug)) return Response.json({ error: 'slug gecersiz' }, { status: 400 })

  const res = await fetch(BASE + '/' + slug, { headers: H, cache: 'no-store' })
  if (!res.ok) return Response.json({ error: 'anizm ' + res.status }, { status: 502 })
  const html = await res.text()

  const idMatch = html.match(/\/bolum\/(\d+)\/(?:ilerleme|izleme)/)
  if (!idMatch) return Response.json({ error: 'bolum kimligi yok' }, { status: 502 })
  const episodeId = Number(idMatch[1])

  const translators: { id: number; name: string }[] = []
  const re = /data-translator-id="(\d+)"[\s\S]{0,300}?title="([^"]*)"/g
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) translators.push({ id: Number(m[1]), name: m[2] || 'Kaynak' })

  const poster = (html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || ''
  const title = ((html.match(/<h1[^>]*>([\s\S]{0,300}?)<\/h1>/) || [])[1] || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return Response.json({ episodeId, translators, poster, title })
}
