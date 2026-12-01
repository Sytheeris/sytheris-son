import { NextRequest } from 'next/server'
import { BASE, H } from '@/lib/anizm/client'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') || ''
  if (!/^[a-z0-9-]{2,160}$/.test(slug)) return Response.json({ error: 'slug gecersiz' }, { status: 400 })

  const res = await fetch(BASE + '/' + slug, { headers: H, cache: 'no-store' })
  if (!res.ok) return Response.json({ error: 'anizm ' + res.status }, { status: 502 })
  const html = await res.text()

  const title = ((html.match(/<h1[^>]*>([^<]{2,200})</) || [])[1] || slug).trim()
  const poster = (html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || ''

  const esc = slug.replace(/-/g, '\\-')
  const re = new RegExp('/' + esc + '-(\\d+)-bolum(?:-final)?-izle', 'g')
  const map = new Map<number, string>()
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const n = Number(m[1])
    if (n) map.set(n, m[0].slice(1))
  }

  return Response.json({
    title,
    poster,
    episodes: [...map.entries()].sort((a, b) => a[0] - b[0]).map(([number, slug]) => ({ number, slug })),
  })
}
