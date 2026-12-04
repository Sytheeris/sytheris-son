import fs from 'node:fs'
import { Pool } from 'pg'

const line = (fs.readFileSync('.env.local', 'utf8').match(/^DATABASE_URL=(.*)$/m) || [])[1] || ''
const raw = line.trim().replace(/^["']+|["']+$/g, '')
const u = new URL(raw)

const pool = new Pool({
  host: u.hostname,
  port: Number(u.port),
  user: decodeURIComponent(u.username),
  password: decodeURIComponent(u.password),
  database: u.pathname.slice(1),
  ssl: { rejectUnauthorized: false },
  max: 2,
})

try {
  const r = await pool.query('select current_user, current_database()')
  console.log('BAGLANDI', r.rows[0])
} catch (e) {
  console.log('HATA', e.code, e.message)
}
await pool.end()