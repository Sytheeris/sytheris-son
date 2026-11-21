import 'server-only'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

export type Src = 'ph' | 'xv'
export type PornItem = { id: string; src: Src; title: string; thumb: string; duration: number; path: string }
export type PornSourceLink = { label: string; url: string }

export const SOURCES: { id: Src; label: string; home: string }[] = [
  { id: 'ph', label: 'Pornhub', home: 'https://www.pornhub.com/' },
  { id: 'xv', label: 'XVideos', home: 'https://www.xvideos.com/' },
]

const REFERER: Record<Src, string> = { ph: 'https://www.pornhub.com/', xv: 'https://www.xvideos.com/' }

/** Pornhub serves a consent/age stub to datacenter IPs unless the cookie set is already there. */
const CONSENT = 'age_verified=1; platform=pc; accessAgeVerified=1; hasVisited=1; country=TR'

const headers = (src: Src) => ({
  'User-Agent': UA,
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9,tr;q=0.8',
  Referer: REFERER[src],
  ...(src === 'ph' ? { Cookie: CONSENT } : {}),
})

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

/** Latin script titles only; the browse feeds otherwise fill up with Arabic clips. */
const latin = (title: string) => {
  const letters = title.replace(/[^\p{L}]/gu, '')
  if (!letters.length) return false
  const ar = (letters.match(/[\u0600-\u06FF]/g) || []).length
  return ar / letters.length < 0.4
}

const isStream = (u: string) => /\.mp4(\?|#|$)/i.test(u) && /(phncdn|pornhub|xvideos|cdn77)/i.test(u)

function parsePh(html: string): PornItem[] {
  const out: PornItem[] = []
  for (const chunk of html.split('pcVideoListItem').slice(1)) {
    if (/class="[^"]*\bsponsored\b/i.test(chunk) || /data-is-ad="true"/i.test(chunk)) continue
    const key = (chunk.match(/viewkey=([a-z0-9]+)/i) || [])[1]
    if (!key) continue
    const img = (chunk.match(/data-src="([^"]+)"/i) || chunk.match(/src="(https:\/\/[^"]+\.(?:jpg|jpeg|webp)[^"]*)"/i) || [])[1] || ''
    const dur = (chunk.match(/class="duration"[^>]*>([^<]+)</i) || [])[1] || ''
    const label = (chunk.match(/title="([^"]+)"/i) || [])[1] || ''
    const title = decode(label) || key
    if (!img || !latin(title)) continue
    out.push({ id: 'ph-' + key, src: 'ph', title, thumb: abs(img), duration: secs(dur), path: '/view_video.php?viewkey=' + key })
  }
  return out
}

function parseXv(html: string): PornItem[] {
  const out: PornItem[] = []
  for (const chunk of html.split('class="thumb"').slice(1)) {
    if (/thumb-block-ad|class="[^"]*\bsponsor/i.test(chunk)) continue
    const path = (chunk.match(/href="(\/video\.[^"]+)"/i) || [])[1]
    if (!path) continue
    const img = (chunk.match(/data-src="([^"]+)"/i) || [])[1] || ''
    const dur = (chunk.match(/class="duration"[^>]*>([^<]+)</i) || [])[1] || ''
    const label = (chunk.match(/title="([^"]+)"/i) || [])[1] || path.split('/').pop() || ''
    const title = decode(label)
    if (!img || !latin(title)) continue
    out.push({ id: 'xv-' + path.split('/')[1].replace(/^video\./, ''), src: 'xv', title, thumb: abs(img), duration: secs(dur), path })
  }
  return out
}

const PARSERS: Record<Src, (html: string) => PornItem[]> = { ph: parsePh, xv: parseXv }

const searchUrl = (src: Src, q: string, page: number) =>
  src === 'ph'
    ? 'https://www.pornhub.com/video/search?search=' + encodeURIComponent(q) + (page > 1 ? '&page=' + page : '')
    : 'https://www.xvideos.com/?k=' + encodeURIComponent(q) + (page > 1 ? '&p=' + page : '')

/** Browse uses "most viewed" on Pornhub and the all-time best wall on XVideos. */
const browseUrl = (src: Src, page: number) =>
  src === 'ph' ? 'https://www.pornhub.com/video?o=mv' + (page > 1 ? '&page=' + page : '') : 'https://www.xvideos.com/best/' + page

async function fromSource(src: Src, q: string, page: number): Promise<PornItem[]> {
  const url = q ? searchUrl(src, clean(q), page) : browseUrl(src, page)
  try {
    const res = await fetch(url, { headers: headers(src), cache: 'no-store', signal: AbortSignal.timeout(15_000) })
    if (!res.ok) return []
    const html = await res.text()
    return PARSERS[src](html).filter((i) => i.thumb && i.title)
  } catch {
    return []
  }
}

export async function searchPorn(q: string, page = 1) {
  const lists = await Promise.all(SOURCES.map((s) => fromSource(s.id, q, page)))
  const out: PornItem[] = []
  const longest = Math.max(...lists.map((l) => l.length), 0)
  for (let i = 0; i < longest; i++) for (const list of lists) if (list[i]) out.push(list[i])
  return { items: out, hasNext: out.length >= 20 }
}

export function pageUrl(src: Src, path: string) {
  return REFERER[src].replace(/\/$/, '') + path
}

export function refererOf(src: Src) {
  return REFERER[src]
}

export function embedUrl(src: Src, id: string) {
  const key = id.replace(/^(ph|xv)-/, '')
  return src === 'xv' ? 'https://www.xvideos.com/embedframe/' + key : 'https://www.pornhub.com/embed/' + key
}

/** Quality blocks look like {"videoUrl":"...","quality":["720"],"format":"mp4"}; read label and url together. */
function harvest(text: string, push: (label: string, url: string) => void, endpoints: string[]) {
  for (const m of text.matchAll(/\{[^{}]*?"videoUrl"\s*:\s*"([^"]+)"[^{}]*?\}/g)) {
    const block = m[0]
    const u = m[1].replace(/\\\//g, '/')
    const fmt = (block.match(/"format"\s*:\s*"(\w+)"/) || [])[1] || ''
    const q = (block.match(/"quality"\s*:\s*\[?\s*"?(\d{3,4})/) || block.match(/"height"\s*:\s*(\d+)/) || [])[1] || ''
    if (u.includes('/get_media')) {
      if (!endpoints.includes(u)) endpoints.push(u)
      continue
    }
    if (fmt === 'hls' || /\.m3u8/i.test(u)) push('hls', u)
    else if (q) push(q + 'p', u)
    else if (/\.mp4/i.test(u)) push('mp4', u)
  }
}

export async function resolveSources(src: Src, path: string): Promise<PornSourceLink[]> {
  if (src !== 'ph' && src !== 'xv') return []
  const out: PornSourceLink[] = []
  const endpoints: string[] = []
  const push = (label: string, raw: string) => {
    const u = abs(raw.replace(/\\\//g, '/'))
    if (!u.startsWith('http')) return
    if (!isStream(u) && !/\.m3u8/i.test(u)) return
    if (!out.some((o) => o.url === u)) out.push({ label, url: u })
  }

  if (src === 'ph') {
    const key = (path.match(/viewkey=([a-z0-9]+)/i) || [])[1] || ''
    // The embed shell is lighter than the watch page and still carries flashvars on IPs where the
    // watch page is served as a JS-only stub. Try it first, then the watch page.
    const candidates = [key ? 'https://www.pornhub.com/embed/' + key : '', pageUrl('ph', path)].filter(Boolean)
    for (const candidate of candidates) {
      try {
        const r = await fetch(candidate, { headers: headers('ph'), cache: 'no-store', signal: AbortSignal.timeout(20_000) })
        if (!r.ok) continue
        harvest(await r.text(), push, endpoints)
      } catch {
        /* siradaki adaya gec */
      }
      if (out.length || endpoints.length) break
    }
    for (const endpoint of endpoints.slice(0, 3)) {
      try {
        const r = await fetch(endpoint, {
          headers: { ...headers('ph'), Accept: 'application/json, text/plain, */*', Origin: 'https://www.pornhub.com', Referer: 'https://www.pornhub.com/' },
          cache: 'no-store',
          signal: AbortSignal.timeout(15_000),
        })
        if (!r.ok) continue
        harvest(await r.text(), push, [])
      } catch {
        /* bu uc acilmadi */
      }
    }
  } else {
    const res = await fetch(pageUrl('xv', path), { headers: headers('xv'), cache: 'no-store', signal: AbortSignal.timeout(20_000) })
    if (!res.ok) throw new Error('sayfa ' + res.status)
    const body = await res.text()
    const pick = (fn: string) => (body.match(new RegExp(fn + "\\('([^']+)'\\)")) || [])[1] || ''
    const hls = pick('setVideoHLS')
    const high = pick('setVideoUrlHigh')
    const low = pick('setVideoUrlLow')
    if (hls) push('hls', hls)
    if (high) push('yuksek', high)
    if (low) push('dusuk', low)
  }
  const rank = (l: string) => (l === 'hls' ? 9999 : parseInt(l, 10) || 0)
  return out.sort((a, b) => rank(b.label) - rank(a.label)).slice(0, 6)
}