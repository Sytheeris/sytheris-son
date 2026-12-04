import { readFileSync } from 'node:fs'
import { Pool } from 'pg'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const raw = (process.env.DATABASE_URL ?? '').trim().replace(/^["']+|["']+$/g, '')
const u = new URL(raw)
const pool = new Pool({ host: u.hostname, port: Number(u.port), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: u.pathname.slice(1), ssl: { rejectUnauthorized: false } })

const a = await pool.query("select key, jsonb_array_length(value) n from sytheris_kv where key like 'episodes:%' order by key limit 5")
console.log('episodes satirlari:', a.rows)
const b = await pool.query("select count(*)::int n from sytheris_kv where key = 'episode-catalog'")
console.log('catalog var mi:', b.rows[0].n)
const c = await pool.query("select key from sytheris_kv order by key limit 20")
console.log('anahtarlar:', c.rows.map((r) => r.key))
await pool.end()