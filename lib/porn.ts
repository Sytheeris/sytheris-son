import 'server-only'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const ORIGIN = 'https://www.xvideos.com'

export type Src = 'xv'
export type PornItem = { id: string; src: Src; title: string; thumb: string; duration: number; path: string }
export type PornSourceLink = { label: string; url: string }

export const SOURCE = { id: 'xv' as Src, label: 'XVideos', home: ORIGIN + '/' }

const headers = {
  'User-Agent': UA,
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9,tr;q=0.8',
  Referer: ORIGIN + '/',
}

const ENT: Record<string, string> = { '&amp;': '&', '&quot;': '"', '&#039;': "'", '&#39;': "'", '&apos;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' }
const decode = (t: string) => t.replace(/&[a-z#0-9]+;/gi, (m) => ENT[m.toLowerCase()] ?? ' ').replace(/\s+/g, ' ').trim()

const secs = (t: string) => {
  let total = 0
  const h = t.match(/(\d+)\s*h/i)
  const m = t.match(/(\d+)\s*min/i)
  const s = t.match(/(\d+)\s*s(?:ec)?/i)
  if (h) total += Number(h[1]) * 3600
  if (m) total += Number(m[1]) * 60
  if (s) total += Number(s[1])
  return total
}

const abs = (u: string) => (u.startsWith('//') ? 'https:' + u : u)
const clean = (q: string) => decode(q).replace(/[^\p{L}\p{N}\s'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 90)

/** Latin script titles only; the browse wall otherwise fills up with Arabic clips. */
const latin = (title: string) => {
  const letters = title.replace(/[^\p{L}]/gu, '')
  if (!letters.length) return false
  const ar = (letters.match(/[\u0600-\u06FF]/g) || []).length
  return ar / letters.length < 0.4
}

const isStream = (u: string) => /\.mp4(\?|#|$)/i.test(u) || /\.m3u8(\?|#|$)/i.test(u)

function parse(html: string): PornItem[] {
  const out: PornItem[] = []
  for (const chunk of html.split('class="thumb"').slice(1)) {
    if (/thumb-block-ad|class="[^"]*\bsponsor/i.test(chunk)) continue
    const path = (chunk.match(/href="(\/video\.[^"]+)"/i) || [])[1]
    if (!path) continue
    const img = (chunk.match(/data-src="([^"]+)"/i) || [])[1] || ''
    const dur = (chunk.match(/class="duration"[^>]*>([^<]+)</i) || [])[1] || ''
    const label = (chunk.match(/title="([^"]+)"/i) || [])[1] || path.split('/').pop() || ''
    const title = decode(label)
    if (!img || !title || !latin(title)) continue
    out.push({ id: 'xv-' + path.split('/')[1].replace(/^video\./, ''), src: 'xv', title, thumb: abs(img), duration: secs(dur), path })
  }
  return out
}

async function fetchList(url: string) {
  const res = await fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(15_000) })
  if (!res.ok) throw new Error('xvideos ' + res.status)
  return parse(await res.text())
}

export async function searchPorn(q: string, page = 1) {
  const p = Math.max(1, page)
  const url = q ? ORIGIN + '/?k=' + encodeURIComponent(clean(q)) + (p > 1 ? '&p=' + p : '') : ORIGIN + '/best/' + p
  const items = await fetchList(url)
  return { items, hasNext: items.length >= 20 }
}

export function pageUrl(_src: Src, path: string) {
  return ORIGIN + path
}

export function refererOf() {
  return ORIGIN + '/'
}

export async function resolveSources(_src: Src, path: string): Promise<PornSourceLink[]> {
  const res = await fetch(ORIGIN + path, { headers, cache: 'no-store', signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error('sayfa ' + res.status)
  const body = await res.text()

  const out: PornSourceLink[] = []
  const push = (label: string, raw: string) => {
    const u = abs(raw.replace(/\\\//g, '/'))
    if (!u.startsWith('http') || !isStream(u)) return
    if (!out.some((o) => o.url === u)) out.push({ label, url: u })
  }

  const pick = (fn: string) => (body.match(new RegExp(fn + "\\('([^']+)'\\)")) || [])[1] || ''
  const hls = pick('setVideoHLS')
  const high = pick('setVideoUrlHigh')
  const low = pick('setVideoUrlLow')
  if (hls) push('hls', hls)
  if (high) push('yuksek', high)
  if (low) push('dusuk', low)

  const rank = (l: string) => (l === 'hls' ? 3 : l === 'yuksek' ? 2 : 1)
  return out.sort((a, b) => rank(b.label) - rank(a.label)).slice(0, 4)
}