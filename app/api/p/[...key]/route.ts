import { NextResponse } from 'next/server'
import { sign, verify } from '@/lib/hmac'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36'

function parts(t: string) {
  const [url, ref] = Buffer.from(t, 'base64url').toString('utf8').split('\n')
  return { url, ref: ref || '' }
}

export async function GET(req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const { key } = await ctx.params
  const path = key.join('/')
  if (!verify(path, new URL(req.url).searchParams.get('s') ?? '')) {
    return NextResponse.json({ error: 'Imza gecersiz' }, { status: 403 })
  }

  const { url, ref } = parts(path.slice(2))
  if (!/^https:\/\//.test(url)) return NextResponse.json({ error: 'kaynak' }, { status: 400 })

  const range = req.headers.get('range')
  const res = await fetch(url, {
    headers: {
      Referer: ref || 'https://anizm.net/',
      Origin: 'https://' + new URL(url).host,
      'User-Agent': UA,
      Accept: '*/*',
      ...(range ? { Range: range } : {}),
    },
    cache: 'no-store',
  }).catch(() => null)
  if (!res) return NextResponse.json({ error: 'upstream' }, { status: 502 })
  if (!res.ok && res.status !== 206) return NextResponse.json({ error: 'upstream ' + res.status }, { status: res.status })

  const ct = res.headers.get('content-type') ?? ''
  if (/text\/html/i.test(ct)) return NextResponse.json({ error: 'html' }, { status: 502 })

  if (/mpegurl/i.test(ct) || /\.m3u8(\?|$)/i.test(url)) {
    const base = new URL(url)
    const body = (await res.text())
      .split('\n')
      .map((line) => {
        const t = line.trim()
        if (!t) return line
        const abs = (u: string) => new URL(u, base).href
        const enc = (u: string) => 'p/' + Buffer.from(abs(u) + '\n' + ref).toString('base64url')
        if (t.startsWith('#')) return line.replace(/URI="([^"]+)"/g, (_, u: string) => 'URI="' + sign(enc(u)) + '"')
        return sign(enc(t))
      })
      .join('\n')
    return new NextResponse(body, {
      headers: { 'content-type': 'application/vnd.apple.mpegurl', 'cache-control': 'public, max-age=10' },
    })
  }

  return new NextResponse(res.body as unknown as ReadableStream, {
    status: res.status,
    headers: {
      'content-type': ct || 'video/mp4',
      'cache-control': 'public, max-age=3600',
      'accept-ranges': 'bytes',
      ...(res.headers.get('content-range') ? { 'content-range': res.headers.get('content-range') as string } : {}),
    },
  })
}