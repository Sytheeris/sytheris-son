export const runtime = 'edge'
export const dynamic = 'force-dynamic'

/** Sink for CSP violations. Vercel keeps the console line, so a broken policy shows up in logs. */
export async function POST(req: Request) {
  const ip = req.headers.get('x-real-ip') || 'local'
  try {
    const body = (await req.json()) as { 'csp-report'?: Record<string, unknown> } & Record<string, unknown>
    const r = (body['csp-report'] ?? body) as Record<string, unknown>
    console.log('[csp]', ip, r['violated-directive'] ?? r['effective-directive'] ?? '?', r['blocked-uri'] ?? '?', r['document-uri'] ?? '?')
  } catch {
    console.log('[csp] unparsed report from', ip)
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}

export function GET() {
  return new Response('csp report sink', { headers: { 'Cache-Control': 'no-store' } })
}