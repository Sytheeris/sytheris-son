import fs from 'node:fs'

const pw = process.argv[2]
if (!pw) throw new Error('sifre yok')

let t = fs.readFileSync('.env.local', 'utf8')
const line = (t.match(/^DATABASE_URL=(.*)$/m) || [])[1] || ''
const raw = line.trim().replace(/^["']+|["']+$/g, '')
const u = new URL(raw)
u.password = pw
t = t.replace(/^DATABASE_URL=.*$/m, 'DATABASE_URL=' + u.toString())
fs.writeFileSync('.env.local', t, 'utf8')
console.log('guncellendi')