/**
 * Fixed-window limiter. Postgres-backed when DATABASE_URL is set (per-deployment, shared across
 * instances), otherwise per-instance memory. No `server-only` marker so it can be imported anywhere.
 */

type Bucket = Map<string, { n: number; at: number }>
const g = globalThis as unknown as { __syRate?: Map<string, Bucket> }
const buckets = (g.__syRate ??= new Map())

let table: Promise<void> | null = null

export function clientIp(headers: Headers) {
  const cf = headers.get('cf-connecting-ip')
  if (cf && process.env.TRUST_CF === '1') return cf.trim() || 'local'
  return headers.get('x-real-ip')?.trim() || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
}

export function tooMany(retryAfter: number, message = 'Cok fazla istek. Biraz sonra tekrar dene.') {
  return Response.json(
    { ok: false, error: message },
    {
      status: 429,
      headers: { 'Retry-After': String(retryAfter), 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' },
    },
  )
}

async function ensure() {
  const { sql } = await import('./store')
  table ??= sql(
    `CREATE TABLE IF NOT EXISTS sytheris_rate (name TEXT NOT NULL, key TEXT NOT NULL, n INT NOT NULL, at TIMESTAMPTZ NOT NULL, PRIMARY KEY (name, key))`,
  )
    .then(() => undefined)
    .catch((e) => {
      table = null
      throw e
    })
  return table
}

function mem(name: string, key: string, max: number, windowMs: number) {
  let bucket = buckets.get(name)
  if (!bucket) buckets.set(name, (bucket = new Map()))
  const now = Date.now()
  const hit = bucket.get(key)
  if (!hit || now - hit.at >= windowMs) {
    if (bucket.size > 5000) bucket.clear()
    bucket.set(key, { n: 1, at: now })
    return 0
  }
  hit.n += 1
  return hit.n > max ? Math.ceil((windowMs - (now - hit.at)) / 1000) : 0
}

/** Asildiysa beklenecek saniyeyi, aksi halde 0 doner. */
export async function rateLimit(name: string, key: string, max: number, windowMs: number): Promise<number> {
  if (process.env.DATABASE_URL) {
    try {
      await ensure()
      const { sql } = await import('./store')
      const rows = await sql<{ n: number; at: string }>(
        `INSERT INTO sytheris_rate (name, key, n, at) VALUES ($1, $2, 1, now())
         ON CONFLICT (name, key) DO UPDATE SET
           n = CASE WHEN sytheris_rate.at < now() - ($3::int * interval '1 millisecond') THEN 1 ELSE sytheris_rate.n + 1 END,
           at = CASE WHEN sytheris_rate.at < now() - ($3::int * interval '1 millisecond') THEN now() ELSE sytheris_rate.at END
         RETURNING n, at`,
        [name, key, windowMs],
      )
      const row = rows[0]
      if (!row || row.n <= max) return 0
      const left = windowMs - (Date.now() - new Date(row.at).getTime())
      return Math.max(1, Math.ceil(left / 1000))
    } catch {
      /* db hatasi: bellege dus */
    }
  }
  return mem(name, key, max, windowMs)
}
