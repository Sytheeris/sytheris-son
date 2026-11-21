import 'server-only'

/**
 * RFC 6238 TOTP for the admin panel: SHA-1, 30 s step, 6 digits, ±1 step skew. The secret is a
 * base32 string in ADMIN_TOTP_SECRET; without it the panel falls back to password only.
 * A code is single-use, so a captured one can't be replayed inside its window.
 */

const used = new Set<string>()

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32(input: string) {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '')
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const ch of clean) {
    value = (value << 5) | ALPHABET.indexOf(ch)
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return new Uint8Array(out)
}

async function hotp(secret: Uint8Array, counter: number) {
  const buf = new Uint8Array(8)
  let c = counter
  for (let i = 7; i >= 0; i--) {
    buf[i] = c & 0xff
    c = Math.floor(c / 256)
  }
  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf))
  const off = mac[mac.length - 1] & 0x0f
  const code = ((mac[off] & 0x7f) << 24) | (mac[off + 1] << 16) | (mac[off + 2] << 8) | mac[off + 3]
  return String(code % 1_000_000).padStart(6, '0')
}

export function totpEnabled() {
  return (process.env.ADMIN_TOTP_SECRET ?? '').replace(/\s/g, '').length >= 16
}

export async function verifyTotp(input: string, secret = process.env.ADMIN_TOTP_SECRET ?? '') {
  const digits = input.replace(/\D/g, '')
  if (digits.length !== 6 || !secret) return false
  const key = base32(secret)
  if (!key.length) return false

  const step = Math.floor(Date.now() / 30_000)
  for (const skew of [-1, 0, 1]) {
    const candidate = `${step + skew}:${digits}`
    if (used.has(candidate)) continue
    if ((await hotp(key, step + skew)) !== digits) continue
    if (used.size > 500) used.clear()
    used.add(candidate)
    return true
  }
  return false
}

/** otpauth:// URI for the authenticator app; shown once in the admin panel. */
export function otpauthUri(label: string, secret: string) {
  const q = new URLSearchParams({ secret: secret.replace(/\s/g, ''), issuer: 'Sytheris', digits: '6', period: '30' })
  return `otpauth://totp/${encodeURIComponent(label)}?${q.toString()}`
}