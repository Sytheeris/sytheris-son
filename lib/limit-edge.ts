/**
 * Edge-safe distributed counter. The proxy runs in the edge runtime where `pg` is unavailable, so
 * hits go through Supabase's PostgREST RPC over fetch and land on the same row for every lambda.
 * Returns the seconds to wait, or -1 when no credentials are configured (caller falls back to memory).
 */

function project() {
  const explicit = process.env.SUPABASE_URL
  if (explicit) return explicit.replace(/\/$/, '')
  const url = process.env.DATABASE_URL ?? ''
  const ref = url.match(/postgres\.([a-z0-9]+)\./i)?.[1] ?? url.match(/db\.([a-z0-9]+)\.supabase\.co/i)?.[1]
  return ref ? `https://${ref}.supabase.co` : ''
}

const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || ''

export function edgeLimitReady() {
  return Boolean(project() && key())
}

export async function edgeLimit(name: string, id: string, max: number, windowMs: number): Promise<number> {
  const base = project()
  const token = key()
  if (!base || !token) return -1

  try {
    const res = await fetch(`${base}/rest/v1/rpc/sy_hit`, {
      method: 'POST',
      headers: {
        apikey: token,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({ p_key: `${name}:${id}`, p_window_ms: windowMs }),
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    })
    if (!res.ok) return -1
    const row = (await res.json()) as { n?: number; reset_ms?: number }[] | { n?: number; reset_ms?: number }
    const hit = Array.isArray(row) ? row[0] : row
    if (!hit || typeof hit.n !== 'number') return -1
    if (hit.n <= max) return 0
    return Math.max(1, Math.ceil((hit.reset_ms ?? windowMs) / 1000))
  } catch {
    return -1
  }
}