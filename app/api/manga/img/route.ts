const UA = 'Sytheris/1.0 (manga reader)'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const HOSTS = /(^|\.)(mangadex\.org|mangadex\.network|mangadex\.dev|nhentai\.net)$/i

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get('u')
  if (!u) return new Response('u yok', { status: 400 })

  let target: URL
  try {
    target = new URL(Buffer.from(u, 'base64url').toString('utf8'))
  } catch {
    return new Response('u bozuk', { status: 400 })
  }
  if (target.protocol !== 'https:' || !HOSTS.test(target.hostname)) return new Response('host', { status: 400 })

  const { safeFetch } = await import('@/lib/safe-url')
  const res = await safeFetch(target.toString(), {
    headers: { 'User-Agent': UA, Accept: 'image/*', Referer: 'https://nhentai.net/' },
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