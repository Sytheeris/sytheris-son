import { NextRequest } from 'next/server'
import { proxyUrl, UPSTREAM_HEADERS } from '@/lib/hanime/relay'
import { clientIp, rateLimit, tooMany } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const HOSTS = /^([a-z0-9-]+\.)*rule34\.[a-z]+$/

export async function GET(req: NextRequest) {
  const wait = await rateLimit('r34file', clientIp(req.headers), 300, 60_000)
  if (wait) return tooMany(wait)

  const u = req.nextUrl.searchParams.get('u') || ''
  let target = ''
  try {
    target = Buffer.from(u, 'base64url').toString()
  } catch {
    return new Response('u', { status: 400 })
  }

  let host = ''
  try {
    const parsed = new URL(target)
    if (parsed.protocol !== 'https:') return new Response('proto', { status: 400 })
    host = parsed.hostname.toLowerCase()
  } catch {
    return new Response('url', { status: 400 })
  }
  if (!HOSTS.test(host)) return new Response('host', { status: 400 })

  const up = await fetch(proxyUrl(target), {
    headers: { ...UPSTREAM_HEADERS, Accept: 'image/*,video/*,*/*' },
    signal: AbortSignal.timeout(25_000),
  })
  if (!up.ok) return new Response('upstream ' + up.status, { status: 502 })

  const headers: Record<string, string> = {
    'Content-Type': up.headers.get('content-type') || 'application/octet-stream',
    'Cache-Control': 'public, max-age=86400',
  }
  const len = up.headers.get('content-length')
  if (len) headers['Content-Length'] = len
  return new Response(up.body, { status: up.status, headers })
}
