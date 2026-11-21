import { NextResponse, type NextRequest } from 'next/server'
import { GATE_PATH, gateCookieName, gateEnabled, isOpenPath, verifyGateToken } from '@/lib/gate'
import { clientIp, rateLimit, tooMany } from '@/lib/rate-limit'
import { bannedFor, forgive, strike } from '@/lib/attack'
import { edgeLimit } from '@/lib/limit-edge'
import { bodyLimit, harden, isBlockedPath, isBotClient, limitRule, methodAllowed, sameOrigin } from '@/lib/security'

/** Whole-site ceiling per IP per minute. Static assets never reach the proxy, so this only counts real work. */
const GLOBAL_MAX = 500
const GLOBAL_WINDOW = 60000
const ALLOW = 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS'

function deny(status: number, error: string, extra?: Record<string, string>) {
  const headers = harden(new Headers({ 'Cache-Control': 'no-store', ...extra }))
  return NextResponse.json({ ok: false, error }, { status, headers })
}

/** Distributed first (every lambda shares one counter); memory only when no Supabase credentials exist. */
async function limit(name: string, ip: string, max: number, windowMs: number) {
  const edge = await edgeLimit(name, ip, max, windowMs)
  if (edge >= 0) return edge
  return rateLimit(name, ip, max, windowMs)
}

/** deny() plus a reputation strike, so repeated failures escalate into a ban. */
function penalize(ip: string, status: number, error: string, extra?: Record<string, string>) {
  const wait = strike(ip, status === 403 ? 2 : 1) || bannedFor(ip)
  return deny(status, error, wait ? { ...extra, 'Retry-After': String(wait) } : extra)
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const method = request.method.toUpperCase()
  const isApi = pathname.startsWith('/api/')
  const isAction = request.headers.has('next-action')
  const isSafe = method === 'GET' || method === 'HEAD' || method === 'OPTIONS'
  const ip = clientIp(request.headers)

  // Banned IPs never touch the rest of the pipeline.
  const ban = bannedFor(ip)
  if (ban) return deny(429, 'Çok fazla hatalı istek. Ban süresi bekleniyor.', { 'Retry-After': String(ban) })

  // Absurd header sets are a cheap DoS vector; real browsers stay far below these.
  const headerCount = [...request.headers.keys()].length
  if (headerCount > 90) return penalize(ip, 431, 'Başlık sayısı çok fazla.')
  const ua = request.headers.get('user-agent') || ''
  if (ua.length > 512) return penalize(ip, 431, 'User-Agent çok uzun.')
  if (pathname.length > 512) return penalize(ip, 414, 'Yol çok uzun.')

  if (isBlockedPath(pathname)) return penalize(ip, 403, 'Böyle bir yol yok.')
  if (!methodAllowed(method, pathname, isAction)) return penalize(ip, 405, 'Metot desteklenmiyor.', { Allow: ALLOW })

  // APIs must declare a shape we know how to parse before anything reads the body.
  if (isApi && !isSafe && !isAction) {
    const ct = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    if (ct && !/^(application\/(json|x-www-form-urlencoded|octet-stream)|multipart\/form-data|text\/plain)$/.test(ct)) {
      return penalize(ip, 415, 'Desteklenmeyen içerik tipi.')
    }
  }

  // Cross-site write protection. Runs before the gate so a cookieless deployment stays covered.
  if (!isSafe && !sameOrigin(request)) return penalize(ip, 403, 'İstek kaynağı doğrulanamadı.')

  const cap = bodyLimit(pathname, isAction)
  if (cap) {
    const declared = Number(request.headers.get('content-length') || 0)
    if (declared > cap) return penalize(ip, 413, 'Gövde çok büyük.')
  }

  if (method !== 'OPTIONS') {
    const globalWait = await limit('global', ip, GLOBAL_MAX, GLOBAL_WINDOW)
    if (globalWait) return tooMany(globalWait)

    const rule = limitRule(pathname)
    if (rule) {
      const wait = await limit(rule.name, ip, rule.max, rule.window)
      if (wait) return tooMany(wait, 'Bu bölüm için istek sınırı aşıldı.')
    }
  }

  // Scripted page crawlers are refused; real browsers always send Sec-Fetch-Site, bots never do.
  if (!isApi && !isAction && method === 'GET' && !request.headers.get('sec-fetch-site')) {
    if (isBotClient(ua)) return penalize(ip, 403, 'Tarayıcı doğrulanamadı.')
  }

  if (gateEnabled() && !isOpenPath(pathname) && !(await verifyGateToken(request.cookies.get(gateCookieName())?.value))) {
    const isNavigation = isSafe && !isApi
    if (!isNavigation) {
      return penalize(ip, 401, 'Bu alan özel. Önce erişim kapısından geçmelisin.')
    }
    const url = request.nextUrl.clone()
    url.pathname = GATE_PATH
    // Keep any existing query (e.g. preview tokens) so the redirect never drops host-level auth.
    url.search = search
    url.searchParams.set('next', `${pathname}${search}`)
    const redirect = NextResponse.redirect(url)
    harden(redirect.headers)
    return redirect
  }

  forgive(ip)
  const headers = new Headers(request.headers)
  headers.set('x-pathname', pathname)
  headers.set('x-request-id', crypto.randomUUID())
  const response = NextResponse.next({ request: { headers } })
  harden(response.headers)
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|avif|gif|ico|zip|woff2?|mp3|mp4|webm)$).*)'],
}