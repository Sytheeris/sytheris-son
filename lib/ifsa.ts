import 'server-only'
import { searchPorn, resolveSources } from './porn'

const ORIGIN = 'https://ifsaarsivi.com'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const LIMIT = 48
const HEDEF = 24

const headers = {
  'User-Agent': UA,
  Accept: 'application/json,text/html;q=0.9,*/*;q=0.8',
  Referer: ORIGIN + '/',
}

export type Src = 'ifa' | 'xv'
export type IfsaItem = {
  id: string
  src: Src
  title: string
  thumb: string
  duration: number
  quality: string
  star: string
  path: string
}

export const SOURCES = [
  { id: 'ifa' as Src, label: 'Ifsa Arsivi' },
  { id: 'xv' as Src, label: 'XVideos' },
]

export const CATS = [
  { id: '', label: 'Hepsi' },
  { id: 'turkish', label: 'Turk' },
  { id: 'ev-yapimi', label: 'Ev yapimi' },
  { id: 'onlyfans', label: 'OnlyFans' },
]

type IfaVideo = {
  title?: string
  slug?: string
  description?: string
  duration?: number
  thumbnail_url?: string
  video_url?: string
  quality?: string
  stars?: { name?: string }[]
}

/** Yabanci partner isaretleri. "siyah" tek basina elenmez: "siyah sutyen" cok yaygin. */
const MARK = /zenci|siyahi|ebony|afrik|nijerya|kenya|jamaika|karayip|rus |rusa|ukrayn|romen|bulgar|brezilya|kolombiyali|venezuelali|latin|asyali|japon|koreli|cinli|taylandli|filipinli/i

const hay = (v: IfaVideo) =>
  [v.title || '', v.description || '', (v.stars ?? []).map((s) => s.name || '').join(' ')].join(' ')

/** Iki kayitli taraf varsa cift kabul edilir; bunlar listede one alinir. */
const couple = (v: IfaVideo) => (v.stars ?? []).length >= 2

function map(v: IfaVideo): IfsaItem {
  return {
    id: 'ifa.' + v.slug,
    src: 'ifa',
    title: (v.title || '').trim().slice(0, 140),
    thumb: v.thumbnail_url || '',
    duration: Number(v.duration) || 0,
    quality: v.quality || '',
    star: (v.stars ?? []).map((s) => s.name).filter(Boolean).join(' + ').slice(0, 60),
    path: v.slug || '',
  }
}

async function chunk(offset: number, q: string, cat: string) {
  const p = new URLSearchParams({ limit: String(LIMIT), offset: String(offset) })
  if (q) p.set('q', q)
  if (cat) p.set('category', cat)
  const res = await fetch(ORIGIN + '/api/videos?' + p.toString(), {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error('ifsa ' + res.status)
  const json = (await res.json()) as { videos?: IfaVideo[] }
  return json.videos ?? []
}

async function ifaList(page: number, q: string, cat: string) {
  const seen = new Set<string>()
  const pool: IfaVideo[] = []
  let offset = (page - 1) * LIMIT
  let guard = 0

  while (pool.length < HEDEF * 2 && guard < 3) {
    const list = await chunk(offset, q, cat)
    guard++
    offset += LIMIT
    if (!list.length) break
    for (const v of list) {
      if (!v.slug || !v.thumbnail_url || seen.has(v.slug)) continue
      seen.add(v.slug)
      if (MARK.test(hay(v))) continue
      pool.push(v)
    }
  }

export async function resolveIfsa(src: string, path: string) {
  if (src === 'xv') return resolveSources('xv', path)
  if (!/^[a-z0-9-]{5,120}$/.test(path)) throw new Error('yol')
  const res = await fetch(ORIGIN + '/video/' + path, {
    headers: { ...headers, Accept: 'text/html,application/xhtml+xml' },
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error('sayfa ' + res.status)
  const html = await res.text()
  const m = html.match(/https:\/\/cdn\.dmcdn-mediastream\.work\/[a-f0-9-]{36}\/playlist\.m3u8/)
  if (!m) throw new Error('kaynak yok')
  return [{ label: 'hls', url: m[0] }]
}
}

async function xvList(page: number, q: string) {
  const r = await searchPorn(q || 'turk ifsa', page)
  const items: IfsaItem[] = r.items
    .filter((i) => !MARK.test(i.title))
    .map((i) => ({
      id: 'xv.' + i.id,
      src: 'xv' as const,
      title: i.title,
      thumb: i.thumb,
      duration: i.duration,
      quality: '',
      star: '',
      path: i.path,
    }))
  return { items, hasNext: r.hasNext }
}

export async function listIfsa(o: { src?: string; page?: number; q?: string; cat?: string }) {
  const page = Math.max(1, o.page || 1)
  const q = (o.q || '').trim().slice(0, 60)
  if (o.src === 'xv') return xvList(page, q)
  return ifaList(page, q, (o.cat || 'turkish').trim())
}

export async function resolveIfsa(src: string, path: string) {
  if (src === 'xv') return resolveSources('xv', path)
  if (!/^[a-z0-9-]{5,120}$/.test(path)) throw new Error('yol')
  const res = await fetch(ORIGIN + '/video/' + path, {
    headers: { ...headers, Accept: 'text/html,application/xhtml+xml' },
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error('sayfa ' + res.status)
  const html = await res.text()
  const m = html.match(/https:\/\/cdn\.dmcdn-mediastream\.work\/[a-f0-9-]{36}\/playlist\.m3u8/)
  if (!m) throw new Error('kaynak yok')
  return [{ label: 'hls', url: m[0] }]
}

export const refererOf = () => ORIGIN + '/'
export const pageHref = (src: string, path: string) => (src === 'xv' ? 'https://www.xvideos.com' + path : ORIGIN + '/video/' + path)
export const thumbUrl = (u: string) => '/api/ifsa/thumb?u=' + Buffer.from(u).toString('base64url')