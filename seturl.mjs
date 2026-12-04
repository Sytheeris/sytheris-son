import fs from 'node:fs'

const v = process.argv[2]
if (!v) throw new Error('url yok')

let t = fs.readFileSync('.env.local', 'utf8')
if (/^DATABASE_URL=/m.test(t)) t = t.replace(/^DATABASE_URL=.*$/m, 'DATABASE_URL=' + v)
else t = t.trimEnd() + '\nDATABASE_URL=' + v
fs.writeFileSync('.env.local', t, 'utf8')
console.log('yazildi')