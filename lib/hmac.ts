import { createHmac, timingSafeEqual } from 'node:crypto'

const SECRET = process.env.MEDIA_SECRET || 'dev-secret'

export function sign(key: string) {
  const sig = createHmac('sha256', SECRET).update(key).digest('base64url')
  return '/api/m/' + key + '?s=' + sig
}

export function verify(key: string, sig: string) {
  if (!sig) return false
  const want = createHmac('sha256', SECRET).update(key).digest('base64url')
  const a = Buffer.from(want)
  const b = Buffer.from(sig)
  return a.length === b.length && timingSafeEqual(a, b)
}