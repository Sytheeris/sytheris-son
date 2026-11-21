import { safeFetch } from '@/lib/safe-url'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Each CDN only serves posters to its own referer, so the host decides the header. */
const HOSTS: { test: RegExp; referer: string }[] = [
  { test: /(^|\.)(phncdn\.com|pornhub\.com|pornhub\.org)$/i, referer: 'https://www.pornhub.com/' },
  { test: /(^|\.)(xvideos-cdn\.com|xvideos\.com|cdn77\.org|cdn77\.com)$/i, referer: 'https://www.xvideos.com/' },
  { test: /(^|\.)(xnxx-cdn\.com|xnxx\.com)$/i, referer: 'https://www.xnxx.com/' },
]

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get('u')
  if (!u) return new Response('u yok', { status: 400 })

  let target: URL
  try {
    target = new URL(Buffer.from(u, 'base64url').toString('utf8'))
  } catch {
    return new Response('u bozuk', { status: 400 })
  }

  const rule = HOSTS.find((h) => h.test.test(target.hostname))
  if (!rule || target.protocol !== 'https:') return new Response('host', { status: 400 })

  const res = await safeFetch(target.toString(), {
    headers: { 'User-Agent': UA, Accept: 'image/*', Referer: rule.referer },
    cache: 'force-cache',
  }).catch(() => null)
  if (!res || !res.ok) return new Response('kaynak', { status: 502 })

  const type = res.headers.get('content-type') || ''
  if (!type.startsWith('image/')) return new Response('tip', { status: 502 })

  return new Response(await res.arrayBuffer(), {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400, immutable',
    },
  })
}