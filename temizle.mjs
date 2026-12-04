import { readFileSync } from 'node:fs'
import { Pool } from 'pg'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const raw = (process.env.DATABASE_URL ?? '').trim().replace(/^["']+|["']+$/g, '')
const u = new URL(raw)
const pool = new Pool({ host: u.hostname, port: Number(u.port), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: u.pathname.slice(1), ssl: { rejectUnauthorized: false } })

const r = await pool.query("delete from sytheris_kv where key like 'episodes:%' or key in ('episode-catalog','episode-index')")
console.log('silinen satir:', r.rowCount)
await pool.end()