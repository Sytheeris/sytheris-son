import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 20

type Check = { id: string; label: string; ok: boolean; weight: number; hint: string }

const PRIVATE = /^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/

function normalize(raw: string) {
  const v = raw.trim()
  if (!v) return null
  const withProto = /^https?:\/\//i.test(v) ? v : 'https://' + v
  try {
    const u = new URL(withProto)
    if (!/^https?:$/.test(u.protocol)) return null
    if (PRIVATE.test(u.hostname)) return null
    return u
  } catch {
    return null
  }
}

function grade(score: number) {
  if (score >= 90) return 'A'
  if (score >= 75) return 'B'
  if (score >= 55) return 'C'
  if (score >= 35) return 'D'
  return 'F'
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { url?: string }
  const u = normalize(body.url ?? '')
  if (!u) {
    return NextResponse.json({ error: 'Gecerli bir http(s) adresi ver. Yerel adresler desteklenmez.' }, { status: 400 })
  }

  let res: Response
  try {
    res = await fetch(u.toString(), {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(9000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SytherisHeaderTest/1.0)', Accept: 'text/html,*/*' },
    })
  } catch {
    return NextResponse.json({ error: 'Adrese ulasilamadi ya da zaman asimina ugradi.' }, { status: 502 })
  }

  const h = res.headers
  const csp = h.get('content-security-policy') ?? ''
  const cookies = h.getSetCookie?.() ?? []
  const insecureCookie = cookies.some((c) => !/;\s*secure/i.test(c))
  const noFlags = cookies.some((c) => !/httponly/i.test(c) || !/samesite/i.test(c))

  const checks: Check[] = [
    { id: 'hsts', label: 'Strict-Transport-Security', ok: Boolean(h.get('strict-transport-security')), weight: 14, hint: 'HTTPS zorunlulugu. max-age=31536000; includeSubDomains; preload.' },
    { id: 'csp', label: 'Content-Security-Policy', ok: Boolean(csp), weight: 18, hint: 'Yoksa XSS yuzeyi tamamen acik.' },
    { id: 'csp-inline', label: "CSP'de unsafe-inline yok", ok: Boolean(csp) && !/unsafe-inline/.test(csp), weight: 8, hint: 'Nonce ya da hash kullan.' },
    { id: 'csp-eval', label: "CSP'de unsafe-eval yok", ok: Boolean(csp) && !/unsafe-eval/.test(csp), weight: 6, hint: 'Zorunlu degilse kaldir.' },
    { id: 'nosniff', label: 'X-Content-Type-Options', ok: (h.get('x-content-type-options') ?? '').toLowerCase().includes('nosniff'), weight: 8, hint: 'nosniff olmali.' },
    { id: 'referrer', label: 'Referrer-Policy', ok: Boolean(h.get('referrer-policy')), weight: 6, hint: 'strict-origin-when-cross-origin iyi bir varsayilan.' },
    { id: 'perms', label: 'Permissions-Policy', ok: Boolean(h.get('permissions-policy')), weight: 6, hint: 'Kullanilmayan API leri kapat.' },
    { id: 'frame', label: 'Cerceve korumasi', ok: Boolean(h.get('x-frame-options') || /frame-ancestors/.test(csp)), weight: 8, hint: "frame-ancestors 'none' tercih edilir." },
    { id: 'coop', label: 'Cross-Origin-Opener-Policy', ok: Boolean(h.get('cross-origin-opener-policy')), weight: 5, hint: 'same-origin.' },
    { id: 'corp', label: 'Cross-Origin-Resource-Policy', ok: Boolean(h.get('cross-origin-resource-policy')), weight: 4, hint: 'same-origin ya da same-site.' },
    { id: 'cookies', label: 'Cerez Secure bayragi', ok: cookies.length === 0 || !insecureCookie, weight: 8, hint: 'Tum cerezler Secure olmali.' },
    { id: 'cookie-flags', label: 'Cerez HttpOnly ve SameSite', ok: cookies.length === 0 || !noFlags, weight: 9, hint: 'HttpOnly + SameSite birlikte.' },
  ]

  const total = checks.reduce((n, c) => n + c.weight, 0)
  const got = checks.reduce((n, c) => n + (c.ok ? c.weight : 0), 0)
  const score = Math.round((got / total) * 100)

  return NextResponse.json({
    url: res.url || u.toString(),
    status: res.status,
    score,
    grade: grade(score),
    checks,
    present: [...h.keys()].sort(),
    cookieCount: cookies.length,
  })
}