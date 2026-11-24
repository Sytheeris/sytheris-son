import { NextRequest } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const HOSTS = [/^([a-z0-9-]+\.)*dmcdn-mediastream\.work$/]

export async function GET(req: NextRequest) {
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
  if (!HOSTS.some((re) => re.test(host))) return new Response('host', { status: 400 })

  const up = await fetch(target, {
    headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://ifsaarsivi.com/', Accept: 'image/*,*/*' },
    signal: AbortSignal.timeout(20_000),
  })
  if (!up.ok) return new Response('upstream ' + up.status, { status: 502 })

  const headers: Record<string, string> = {
    'Content-Type': up.headers.get('content-type') || 'image/webp',
    'Cache-Control': 'public, max-age=86400',
  }
  const len = up.headers.get('content-length')
  if (len) headers['Content-Length'] = len
  return new Response(up.body, { status: up.status, headers })
}