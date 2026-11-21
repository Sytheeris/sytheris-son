/**
 * Proof-of-work for the gate. A browser has to burn a few hundred milliseconds of SHA-256 before
 * the access key is even compared, which makes scripted guessing measurably expensive. Challenges
 * are HMAC-signed so they cannot be forged, and every nonce is single-use.
 */
import { gateKey } from './gate'

const enc = new TextEncoder()
const used = new Set<string>()
/** Leading base64url chars that must be '0'. The alphabet is 64 wide, so 3 chars is ~262k hashes (~1s), 4 would be ~16.7M. */
const DIFFICULTY = 3
const TTL = 5 * 60_000

function toBase64Url(bytes: ArrayBuffer | Uint8Array) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let bin = ''
  for (const b of arr) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function hmac(data: string) {
  const secret = `sy-pow-v1|${process.env.SESSION_SECRET ?? ''}|${gateKey()}`
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return toBase64Url(await crypto.subtle.sign('HMAC', key, enc.encode(data)))
}

export async function issueChallenge() {
  const nonce = toBase64Url(crypto.getRandomValues(new Uint8Array(16)))
  const exp = Date.now() + TTL
  return { nonce, exp, sig: await hmac(`${exp}.${nonce}`), difficulty: DIFFICULTY }
}

export async function verifyChallenge(nonce: string, exp: string, sig: string, solution: string) {
  const expiry = Number(exp)
  if (!nonce || !solution || !Number.isFinite(expiry) || Date.now() > expiry) return false
  if (used.has(nonce)) return false
  if (sig !== (await hmac(`${exp}.${nonce}`))) return false

  const digest = toBase64Url(await crypto.subtle.digest('SHA-256', enc.encode(`${nonce}:${solution}`)))
  if (!digest.startsWith('0'.repeat(DIFFICULTY))) return false

  if (used.size > 5000) used.clear()
  used.add(nonce)
  return true
}