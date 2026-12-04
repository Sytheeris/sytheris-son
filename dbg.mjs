import fs from 'node:fs'

const line = (fs.readFileSync('.env.local', 'utf8').match(/^DATABASE_URL=(.*)$/m) || [])[1] || ''
const raw = line.trim().replace(/^["']+|["']+$/g, '')
const proto = raw.indexOf('://')
const at = raw.lastIndexOf('@')
console.log('len', raw.length, 'proto', proto, 'at', at)
const auth = raw.slice(proto + 3, at)
const c = auth.indexOf(':')
console.log('user', JSON.stringify(auth.slice(0, c)))
console.log('pw', JSON.stringify(auth.slice(c + 1)))
console.log('tail', JSON.stringify(raw.slice(at + 1)))