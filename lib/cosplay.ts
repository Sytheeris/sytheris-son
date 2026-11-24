import 'server-only'

const ORIGIN = 'https://cosplaytele.com'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const headers = {
  'User-Agent': UA,
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9,tr;q=0.8',
  Referer: ORIGIN + '/',
}

export const CATS = [
  { id: 'cosplay-ero', label: 'Erotik' },
  { id: 'cosplay-nudee', label: 'Ciplak' },
  { id: 'cosplay', label: 'Genel' },
  { id: 'video-cosplayyy', label: 'Video' },
] as const

export type CosplaySet = { id: string; path: string; title: string; author: string; cover: string }
export type CosplayList = { sets: CosplaySet[]; hasNext: boolean }

const ENT: Record<string, string> = {
  '&#8211;': '-', '&#8212;': '-', '&#8216;': "'", '&#8217;': "'", '&#8220;': '"', '&#8221;': '"',
  '&amp;': '&', '&quot;': '"', '&#039;': "'", '&#39;': "'", '&nbsp;': ' ',
}
const decode = (t: string) => t.replace(/&[a-z#0-9]+;/gi, (m) => ENT[m.toLowerCase()] ?? ' ')
const clean = (t: string) =>
  decode(t).replace(/[ÔÇ£"].*?[ÔÇØ"]\s*$/, '').replace(/\s+/g, ' ').trim().slice(0, 140)
const authorOf = (t: string) => (t.split(/\scosplay\s/i)[0] || '').trim().slice(0, 60)

const OK_PATH = /^https:\/\/cosplaytele\.com\/[a-z0-9-]{3,80}\/$/

export async function listCosplay(cat: string, page = 1): Promise<CosplayList> {
  const c = CATS.some((x) => x.id === cat) ? cat : 'cosplay-ero'
  const p = Math.max(1, page)
  const url = ORIGIN + '/category/' + c + '/' + (p > 1 ? 'page/' + p + '/' : '')
  const res = await fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error('cosplaytele ' + res.status)
  const html = await res.text()

  const sets: CosplaySet[] = []
  const seen = new Set<string>()
  for (const chunk of html.split('class="col post-item"').slice(1)) {
    const path = (chunk.match(/href="(https:\/\/cosplaytele\.com\/[a-z0-9-]{3,80}\/)"/i) || [])[1]
    const cover = (chunk.match(/src="(https:\/\/cosplaytele\.com\/wp-content\/uploads\/[^"]+)"/i) || [])[1]
    const raw =
      (chunk.match(/aria-label="([^"]{3,220})"/i) || [])[1] ||
      (chunk.match(/class="plain">([^<]{3,220})</i) || [])[1] ||
      ''
    if (!path || !cover || !raw || seen.has(path)) continue
    seen.add(path)
    const title = clean(raw)
    if (!title) continue
    sets.push({ id: path.split('/').filter(Boolean).pop() || path, path, title, author: authorOf(title), cover })
  }

  return { sets, hasNext: html.includes('/page/' + (p + 1) + '/') }
}

export async function cosplaySet(path: string) {
  if (!OK_PATH.test(path)) throw new Error('yol')
  const res = await fetch(path, { headers, cache: 'no-store', signal: AbortSignal.timeout(25_000) })
  if (!res.ok) throw new Error('sayfa ' + res.status)
  const html = await res.text()

  const title = clean((html.match(/<h1[^>]*>([\s\S]{0,300}?)<\/h1>/) || [])[1] || '')
  const num = (u: string) => Number((u.match(/-(\d+)_result\./i) || [])[1] || 0)
  const urls = [
    ...new Set(
      [...html.matchAll(/https:\/\/cosplaytele\.com\/wp-content\/uploads\/[^"'\s\\]+?_result\.(?:webp|jpe?g|png)/gi)].map((m) => m[0]),
    ),
  ]
    .filter((u) => !/\/2024\/01\//.test(u))
    .sort((a, b) => num(a) - num(b))

  if (!urls.length) throw new Error('galeri bos')
  return { title, author: authorOf(title), images: urls.slice(0, 200) }
}

export const fileUrl = (u: string) => '/api/cosplay/file?u=' + Buffer.from(u).toString('base64url')