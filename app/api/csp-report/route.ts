export const runtime = 'edge'
export const dynamic = 'force-dynamic'

const MAX = 8192

const cut = (v: unknown) =>
  String(v ?? '?')
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 120)

/** CSP ihlalleri icin sink. Tek rapor = tek log satiri. */
export async function POST(req: Request) {
  const ip = cut(req.headers.get('x-real-ip') || 'local')

  if (Number(req.headers.get('content-length') ?? 0) > MAX) {
    console.log('[csp]', ip, 'oversize')
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
  }

  try {
    const body = (await req.json()) as { 'csp-report'?: Record<string, unknown> } & Record<string, unknown>
    const r = (body['csp-report'] ?? body) as Record<string, unknown>
    console.log(
      '[csp]',
      ip,
      cut(r['violated-directive'] ?? r['effective-directive']),
      cut(r['blocked-uri']),
      cut(r['document-uri']),
    )
  } catch {
    console.log('[csp] unparsed from', ip)
  }

  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}

export function GET() {
  return new Response('csp report sink', { headers: { 'Cache-Control': 'no-store' } })
}
