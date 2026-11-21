/**
 * Edge-safe distributed counter backed by the Cloudflare Worker + KV. The proxy runs in the edge
 * runtime where `pg` is unavailable, so hits go to one shared key in KV instead of per-instance memory.
 * Returns the seconds to wait, or -1 when unconfigured (caller falls back to memory).
 */

const base = () => (process.env.LIMIT_URL || 'https://htv-relay.mumyabra.workers.dev').replace(/\/$/, '')
const token = () => process.env.LIMIT_RELAY_SECRET || ''

export function edgeLimitReady() {
  return Boolean(token())
}

export async function edgeLimit(name: string, id: string, max: number, windowMs: number): Promise<number> {
  if (!token()) return -1

  try {
    const url = `${base()}/limit?k=${encodeURIComponent(`${name}:${id}`)}&max=${max}&w=${windowMs}`
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token()}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(2000),
    })
    if (!res.ok) return -1
    const j = (await res.json()) as { n?: number; reset?: number }
    if (typeof j.n !== 'number') return -1
    if (j.n <= max) return 0
    return Math.max(1, Math.ceil(((j.reset ?? Date.now() + windowMs) - Date.now()) / 1000))
  } catch {
    return -1
  }
}