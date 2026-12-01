import { NextRequest } from 'next/server'
import { BASE, H } from '@/lib/anizm/client'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const SKIP = new Set([
  'arama', 'yeniler', 'takvim', 'kategoriler', 'temalar', 'topluluk', 'girisyap', 'uyeol',
  'magaza', 'profil', 'v3', 'bolum', 'raporver', 'hakkimizda', 'iletisimformu', 'sss',
  'ekibekatil', 'hizmet-sartlari', 'gizlilik-politikasi', 'watch-together', 'fansublar',
])

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim()
  if (q.length < 2) return Response.json({ error: 'q gerekli' }, { status: 400 })
  const res = await fetch(BASE + '/arama?q=' + encodeURIComponent(q), { headers: H, cache: 'no-store' })
  if (!res.ok) return Response.json({ error: 'anizm ' + res.status }, { status: 502 })
  const html = await res.text()

  const out: { slug: string; title: string }[] = []
  const re = /href="https:\/\/anizm\.net\/([a-z0-9-]{2,160})"[^>]*>([\s\S]{0,400}?)<\/(?:a|div)>/g
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const slug = m[1]
    if (SKIP.has(slug) || out.some((o) => o.slug === slug)) continue
    const title = ((m[2].match(/title="([^"]{2,160})"/) || [])[1] || (m[2].match(/>([^<>]{3,160})</) || [])[1] || '').trim()
    if (!title) continue
    out.push({ slug, title })
    if (out.length >= 12) break
  }
  return Response.json({ hits: out })
}
