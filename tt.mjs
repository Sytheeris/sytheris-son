import { readFileSync } from 'node:fs'
import { Pool } from 'pg'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const raw = (process.env.DATABASE_URL ?? '').trim().replace(/^["']+|["']+$/g, '')
const u = new URL(raw)
const pool = new Pool({ host: u.hostname, port: Number(u.port), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: u.pathname.slice(1), ssl: { rejectUnauthorized: false } })

const r = await pool.query(`
  update sytheris_kv
  set value = (
    select jsonb_agg(
      jsonb_set(x.e, '{title}', to_jsonb(
        regexp_replace(
          regexp_replace(coalesce(x.e->>'title', ''), '^Episode\\s*\\d+\\s*[-–:]\\s*', '', 'i'),
          '^\\d+\\.\\s*B[oö]l[uü]m\\s*[-–:]\\s*', '', 'i'
        )
      ))
      order by x.rn
    )
    from (select e, row_number() over () as rn from jsonb_array_elements(value) e) x
  )
  where key like 'episodes:%' and jsonb_typeof(value) = 'array'
`)
console.log('temizlenen seri:', r.rowCount)
await pool.end()