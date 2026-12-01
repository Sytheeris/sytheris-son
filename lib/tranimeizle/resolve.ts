import 'server-only'
import { headersFor, via } from './scrape'

const BASES = process.env.TRANIME_BASE
  ? [process.env.TRANIME_BASE]
  : ['https://tranimeizle.org', 'https://www.tranimeizle.live']

const SKIP = new Set([
  'arama', 'girisyap', 'uyeol', 'topluluk', 'magaza', 'profil', 'sezonluk', 'turler', 'tur',
  'studio', 'takvim', 'rastgele', 'hakkimizda', 'gizlilik', 'kurallar', 'dmca', 'iletisim',
  'api', 'images', 'kapi', 'izle', 'filtreler', 'bildirimler', 'mesajlar', 'ayarlar',
])

export type EpisodeLink = { number: number; slug: string; label: string }

export type Resolved = {
  series: string
  poster: string
  episodes: EpisodeLink[]
}

function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/\u0131/g, 'i')
    .replace(/\u015f/g, 's')
    .replace(/\u011f/g, 'g')
    .replace(/\u00fc/g, 'u')
    .replace(/\u00f6/g, 'o')
    .replace(/\u00e7/g, 'c')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** 0..1. Birebir > icerme > jaccard. */
function score(a: string, b: string) {
  const x = norm(a)
  const y = norm(b)
  if (!x || !y) return 0
  if (x === y) return 1
  if (x.includes(y) || y.includes(x)) return 0.72
  const xs = new Set(x.split(' '))
  const ys = new Set(y.split(' '))
  let hit = 0
  for (const token of xs) if (ys.has(token)) hit++
  return (hit / Math.max(xs.size, ys.size)) * 0.6
}

async function html(path: string) {
  let last: Response | null = null
  for (const base of BASES) {
    try {
      const res = await fetch(via(base + path), { headers: headersFor(base), cache: 'no-store' })
      if (res.ok) return res.text()
      last = res
      if (res.status !== 404) break
    } catch {
      /* sonraki taban */
    }
  }
  throw new Error('tranimeizle ' + (last ? last.status : 'erisilemedi'))
}

type Hit = { slug: string; title: string }

async function searchSeries(query: string): Promise<Hit[]> {
  const body = await html('/arama?q=' + encodeURIComponent(query))
  const re = /href="https?:\/\/(?:www\.)?tranimeizle\.[a-z]+\/([a-z0-9-]+)"/g
  const out: Hit[] = []
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    const slug = m[1]
    if (SKIP.has(slug) || out.some((o) => o.slug === slug)) continue
    const window = body.slice(m.index, m.index + 900)
    const title =
      (window.match(/title="([^"]{2,160})"/) || [])[1] || (window.match(/>([^<>]{2,160})</) || [])[1] || ''
    if (!title.trim()) continue
    out.push({ slug, title: title.trim() })
    if (out.length >= 10) break
  }
  return out
}

async function seriesEpisodes(series: string): Promise<Resolved> {
  if (!/^[a-z0-9-]{2,160}$/.test(series)) throw new Error('slug gecersiz')
  const body = await html('/' + series)
  const esc = series.replace(/-/g, '\\-')
  const re = new RegExp(
    'href="https?:\\/\\/(?:www\\.)?tranimeizle\\.[a-z]+\\/(' + esc + '-(\\d+)-bolum(?:-final)?(?:-izle)?)"',
    'g',
  )

  const map = new Map<number, string>()
  const labels = new Map<number, string>()
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    const n = Number(m[2])
    if (!n) continue
    map.set(n, m[1])
    const window = body.slice(m.index, m.index + 420)
    const text = [...window.matchAll(/>([^<>]{3,140})</g)]
      .map((x) => x[1].trim())
      .filter((x) => x && !/^BL\s*\d+$/i.test(x) && !/^\d+\.\s*B\u00f6l\u00fcm$/i.test(x))
    if (text[0] && !labels.has(n)) labels.set(n, text[0])
  }

  const poster = (body.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || ''
  return {
    series,
    poster,
    episodes: [...map.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([number, slug]) => ({
        number,
        slug,
        label: labels.get(number) || number + '. B\u00f6l\u00fcm' + (slug.includes('-final') ? ' Final' : ''),
      })),
  }
}

const SERIES_TTL = 6 * 60 * 60 * 1000

type Picked = { slug: string; data: Resolved; score: number }

const g = globalThis as unknown as { __syTrPick?: Map<string, { at: number; pick: Picked | null }> }
const seriesCache = (g.__syTrPick ??= new Map())

async function pickSeries(key: string, titles: string[], total: number): Promise<Picked | null> {
  const cached = seriesCache.get(key)
  if (cached && Date.now() - cached.at < SERIES_TTL) return cached.pick

  let best: Picked = { slug: '', data: { series: '', poster: '', episodes: [] }, score: 0 }

  for (const title of titles.slice(0, 4)) {
    if (title.trim().length < 3) continue
    let hits: Hit[] = []
    try {
      hits = await searchSeries(title)
    } catch {
      continue
    }
    for (const hit of hits.slice(0, 6)) {
      const titleScore = Math.max(score(title, hit.title), score(title, hit.slug.replace(/-/g, ' ')))
      if (titleScore < 0.55) continue

      const data = await seriesEpisodes(hit.slug).catch(() => null)
      if (!data || !data.episodes.length) continue

      const closeness = total > 0 ? 1 - Math.min(1, Math.abs(data.episodes.length - total) / Math.max(total, 1)) : 0.5
      const penalty = data.episodes[0].number > 1 ? 0.8 : 1
      const final = (titleScore * 0.7 + closeness * 0.3) * penalty

      if (final > best.score) best = { slug: hit.slug, data, score: final }
    }
    if (best.score >= 0.95) break
  }

  const pick = best.slug ? best : null
  seriesCache.set(key, { at: Date.now(), pick })
  return pick
}

export async function resolveEpisode(
  key: string,
  titles: string[],
  number: number,
  total = 0,
): Promise<Resolved | null> {
  if (!number || number < 1) return null
  const pick = await pickSeries(key, titles, total)
  if (!pick) return null
  if (!pick.data.episodes.some((e) => e.number === number)) return null
  return pick.data
}