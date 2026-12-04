import { BASE, H, UA, session, xhr } from './client'
import { kvGet, kvSet } from '../store'

const norm = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9ğüşıöç ]/gi, ' ').replace(/\s+/g, ' ').trim()

export type Resolved = { url: string; referer: string; kind: 'mp4' | 'm3u8'; source: string }

const key = (id: number, ep: number) => 'src:' + id + ':' + ep

async function titlesOf(id: number) {
  const q = 'query($id:Int){Media(id:$id){title{romaji english native} synonyms}}'
  const r = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: q, variables: { id } }),
    cache: 'no-store',
  })
  if (!r.ok) return [] as string[]
  const j = (await r.json()) as { data?: { Media?: { title?: Record<string, string>; synonyms?: string[] } } }
  const m = j.data?.Media
  return [...Object.values(m?.title ?? {}), ...(m?.synonyms ?? [])].filter(Boolean) as string[]
}

const SKIP = new Set([
  'arama', 'girisyap', 'uyeol', 'yeniler', 'takvim', 'topluluk', 'magaza', 'profil',
  'kategoriler', 'temalar', 'sss', 'hakkimizda', 'iletisimformu', 'ekibekatil',
  'hizmet-sartlari', 'gizlilik-politikasi', 'watch-together', 'fansublar', 'v3', 'bolum',
])

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

async function hrefsFor(q: string, log?: string[]) {
  const s = await session()
  const call = () =>
    fetch(BASE + '/arama?q=' + encodeURIComponent(q), {
      headers: {
        ...H,
        Accept: 'text/html,application/xhtml+xml',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-TOKEN': s.csrf,
        Referer: BASE + '/',
        Cookie: s.cookie,
      },
      cache: 'no-store',
    })

  let res = await call()
  log?.push('search:' + res.status)
  if (!res.ok) {
    await new Promise((r) => setTimeout(r, 1600))
    res = await call()
    log?.push('search2:' + res.status)
  }
  if (!res.ok) return [] as string[]
  const html = await res.text()
  const out: string[] = []
  const re = /href="https:\/\/anizm\.net\/([a-z0-9-]{2,160})"/g
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) if (!out.includes(m[1])) out.push(m[1])
  return out
}

async function slugFor(id: number, log?: string[]) {
  const titles = await titlesOf(id)
  log?.push('titles:' + titles.length)
  if (!titles.length) return null

  const wanted = titles.slice(0, 4).map(slugify).filter((s) => s.length > 1)
  if (!wanted.length) return null

  const seen: string[] = []
  for (const title of titles.slice(0, 4)) {
    for (const h of await hrefsFor(title, log)) {
      if (SKIP.has(h)) continue
      if (!seen.includes(h)) seen.push(h)
      if (wanted.includes(slugify(h))) return h
    }
  }

  for (const q of wanted) {
    const hit = seen.find((h) => slugify(h).startsWith(q) || q.startsWith(slugify(h)))
    if (hit) return hit
  }

  return null
}

async function episodeOf(slug: string, ep: number) {
  const res = await fetch(BASE + '/' + slug, { headers: H, cache: 'no-store' })
  if (!res.ok) return null
  const html = await res.text()
  const esc = slug.replace(/-/g, '\\-')
  const re = new RegExp('/' + esc + '-(\\d+)-bolum(?:-final)?-izle', 'g')
  const map = new Map<number, string>()
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const n = Number(m[1])
    if (n) map.set(n, m[0].slice(1))
  }
  return map.get(ep) ?? null
}

async function episodeIdOf(slug: string) {
  const res = await fetch(BASE + '/' + slug, { headers: H, cache: 'no-store' })
  if (!res.ok) return null
  const html = await res.text()
  const id = (html.match(/\/bolum\/(\d+)\/(?:ilerleme|izleme)/) || [])[1]
  const translators: { id: number; name: string }[] = []
  const re = /data-translator-id="(\d+)"[\s\S]{0,300}?title="([^"]*)"/g
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) translators.push({ id: Number(m[1]), name: m[2] || 'Kaynak' })
  return id ? { episodeId: Number(id), translators } : null
}

function bestVideo(videos: { id?: number; name?: string; quality?: string }[]) {
  const score = (v: { name?: string; quality?: string }) => {
    const s = ((v.quality ?? '') + ' ' + (v.name ?? '')).toLowerCase()
    if (/2160|4k/.test(s)) return 400
    if (/1080/.test(s)) return 300
    if (/720/.test(s)) return 200
    if (/480/.test(s)) return 100
    return 50
  }
  return [...videos].sort((a, b) => score(b) - score(a))[0] ?? null
}

export async function resolveSource(animeId: number, episode: number, bust = false, log?: string[]): Promise<Resolved | null> {
  if (!bust) {
    const hit = await kvGet<Resolved>(key(animeId, episode))
    if (hit) return hit
  }

  const slug = await slugFor(animeId, log)
  log?.push('slug:' + slug)
  if (!slug) return null

  const epSlug = await episodeOf(slug, episode)
  log?.push('ep:' + epSlug)
  if (!epSlug) return null

  const info = await episodeIdOf(epSlug)
  log?.push('info:' + (info?.episodeId ?? '-'))
  if (!info) return null

  const tr = info.translators[0]
  if (!tr) return null

  const vids = (await xhr('/bolum/' + info.episodeId + '/cevirmen/' + tr.id)) as { success?: boolean; videos?: { id?: number; name?: string; quality?: string }[] }
  log?.push('videos:' + (vids.videos?.length ?? 0))
  if (!vids.success || !Array.isArray(vids.videos)) return null

  const video = bestVideo(vids.videos)
  log?.push('video:' + video?.id)
  if (!video?.id) return null

  const { csrf, cookie } = await session()
  const vres = await fetch(BASE + '/bolum/' + info.episodeId + '/video/' + video.id, {
    headers: {
      ...H,
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'X-CSRF-TOKEN': csrf,
      Referer: BASE + '/' + epSlug,
      Cookie: cookie,
    },
    cache: 'no-store',
  })
  if (!vres.ok) {
    log?.push('video-http:' + vres.status)
    return null
  }
  const frame = (await vres.json()) as { url?: string; player?: string }
  const player = frame.url || frame.player
  log?.push('player:' + String(player).slice(0, 60))
  if (!player) return null

  const res = await fetch(player, {
    headers: { 'User-Agent': UA, Referer: BASE + '/', Accept: 'text/html,application/xhtml+xml' },
    redirect: 'manual',
    cache: 'no-store',
  })
  const loc = res.headers.get('location')
  const target = loc ? (loc.startsWith('http') ? loc : new URL(loc, player).toString()) : player
  log?.push('target:' + target.slice(0, 80))
  if (!/^https:\/\//.test(target)) return null

  const out: Resolved = {
    url: target,
    referer: BASE + '/',
    kind: /\.m3u8(\?|$)/i.test(target) ? 'm3u8' : 'mp4',
    source: 'anizm · ' + tr.name,
  }

  await kvSet(key(animeId, episode), out)
  return out
}