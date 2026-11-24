import 'server-only'
import { searchPorn, resolveSources } from './porn'

const ORIGIN = 'https://ifsaarsivi.com'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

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
  duration?: number
  thumbnail_url?: string
  video_url?: string
  quality?: string
  stars?: { name?: string }[]
}

async function ifaList(page: number, q: string, cat: string) {
  const p = new URLSearchParams({ limit: '24', page: String(page) })
  if (q) p.set('q', q)
  if (cat) p.set('category', cat)
  const res = await fetch(ORIGIN + '/api/videos?' + p.toString(), {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error('ifsa ' + res.status)
  const json = (await res.json()) as { videos?: IfaVideo[] }

  const items: IfsaItem[] = []
  for (const v of json.videos ?? []) {
    if (!v.slug || !v.thumbnail_url) continue
    items.push({
      id: 'ifa.' + v.slug,
      src: 'ifa',
      title: (v.title || '').trim().slice(0, 140),
      thumb: v.thumbnail_url,
      duration: Number(v.duration) || 0,
      quality: v.quality || '',
      star: v.stars?.[0]?.name || '',
      path: v.slug,
    })
  }
  return { items, hasNext: items.length >= 20 }
}

async function xvList(page: number, q: string) {
  const r = await searchPorn(q || 'turk ifsa', page)
  const items: IfsaItem[] = r.items.map((i) => ({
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
  return ifaList(page, q, (o.cat || '').trim())
}

export async function resolveIfsa(src: string, path: string) {
  if (src === 'xv') return resolveSources('xv', path)
  if (!/^[a-z0-9-]{5,120}$/.test(path)) throw new Error('yol')
  const res = await fetch(ORIGIN + '/api/videos?slug=' + encodeURIComponent(path), {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error('ifsa ' + res.status)
  const json = (await res.json()) as { videos?: IfaVideo[] }
  const v = (json.videos ?? []).find((x) => x.slug === path) || (json.videos ?? [])[0]
  if (!v?.video_url) throw new Error('kaynak yok')
  return [{ label: 'hls', url: v.video_url }]
}

export const refererOf = () => ORIGIN + '/'
export const pageHref = (src: string, path: string) => (src === 'xv' ? 'https://www.xvideos.com' + path : ORIGIN + '/video/' + path)
export const thumbUrl = (u: string) => '/api/ifsa/thumb?u=' + Buffer.from(u).toString('base64url')