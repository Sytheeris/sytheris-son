import { isLookHost } from '@/lib/moda-source'

export const runtime = 'nodejs'

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get('u')
  if (!u || !isLookHost(u)) return new Response('yok', { status: 400 })

  const res = await fetch(u, {
    headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'image/*' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  }).catch(() => null)

  if (!res || !res.ok) return new Response('yok', { status: 502 })

  return new Response(res.body, {
    headers: {
      'Content-Type': res.headers.get('content-type') ?? 'image/jpeg',
      'Cache-Control': 'public, max-age=604800, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}