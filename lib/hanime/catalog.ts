import 'server-only'

const ENDPOINT = 'https://guest.freeanimehentai.net/api/v11/search_hvs'
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

export type HanimeTag = { id?: number; text: string; slug?: string }

export type HanimeVideo = {
  id: number
  slug: string
  name: string
  titles: string[]
  searchTitles: string
  description: string
  cover: string | null
  poster: string | null
  brand: string | null
  censored: boolean
  durationMs: number
  views: number
  likes: number
  rating: number
  releasedAt: number
  tags: HanimeTag[]
}

type Raw = Record<string, unknown>

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

const toTags = (raw: unknown): HanimeTag[] => {
  if (!Array.isArray(raw)) return []
  return raw
    .map((t) => {
      if (typeof t === 'string') return { text: t }
      const o = t as Raw
      const text = str(o.text) || str(o.name) || str(o.slug)
      return text ? { id: num(o.id) || undefined, text, slug: str(o.slug) || undefined } : null
    })
    .filter((t): t is HanimeTag => Boolean(t))
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/(.)\1+/g, '$1')
    .trim()

const haystack = (v: HanimeVideo) =>
  fold([v.name, v.searchTitles, v.slug, v.brand ?? '', v.tags.map((t) => t.text).join(' ')].join(' '))

function normalize(raw: Raw): HanimeVideo | null {
  const slug = str(raw.slug)
  if (!slug) return null
  const artwork = (raw.artwork ?? {}) as Raw
  return {
    id: num(raw.id),
    slug,
    name: str(raw.name) || slug,
    titles: Array.isArray(raw.titles) ? raw.titles.filter((t): t is string => typeof t === 'string') : [],
    searchTitles: str(raw.search_titles),
    description: str(raw.description),
    cover: str(raw.cover_url) || str(raw.cover) || str(artwork.cover) || null,
    poster: str(raw.poster_url) || str(raw.poster) || str(artwork.poster) || null,
    brand: str(raw.brand) || str(raw.brand_name) || null,
    censored: raw.is_censored === true,
    durationMs: num(raw.duration_in_ms),
    views: num(raw.views),
    likes: num(raw.likes),
    rating: num(raw.rating),
    releasedAt: num(raw.released_at),
    tags: toTags(raw.tags),
  }
}

let cache: { at: number; items: HanimeVideo[] } | null = null
let inflight: Promise<HanimeVideo[]> | null = null
const TTL = 10 * 60 * 1000

async function load(): Promise<HanimeVideo[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.items
  inflight ??= (async () => {
    const res = await fetch(ENDPOINT, {
      headers: { 'User-Agent': UA, Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    })
    if (!res.ok) throw new Error('hanime katalog ' + res.status)
    const json = (await res.json()) as { data?: Raw[] }
    const items = (json.data ?? []).map(normalize).filter((v): v is HanimeVideo => Boolean(v))
    if (items.length) cache = { at: Date.now(), items }
    return items
  })().finally(() => {
    inflight = null
  })
  return inflight
}

async function safeLoad(): Promise<HanimeVideo[]> {
  try {
    return await load()
  } catch {
    return cache?.items ?? []
  }
}

export type HanimeSort = 'trending' | 'new' | 'top' | 'az'

const SORTERS: Record<HanimeSort, (a: HanimeVideo, b: HanimeVideo) => number> = {
  trending: (a, b) => b.views - a.views,
  new: (a, b) => b.releasedAt - a.releasedAt,
  top: (a, b) => b.likes - a.likes,
  az: (a, b) => a.name.localeCompare(b.name),
}

export const PER_PAGE = 30

export type HanimeQuery = { q?: string; tag?: string; brand?: string; sort?: HanimeSort; page?: number; censored?: boolean }

export async function searchHanime(input: HanimeQuery) {
  const all = await safeLoad()
  const q = input.q?.trim()
  const tag = input.tag?.trim().toLowerCase()
  const brand = input.brand?.trim().toLowerCase()

  let items = all

  if (q) {
    const tokens = fold(q).split(' ').filter(Boolean)
    if (tokens.length) {
      const scored = items.map((v) => ({ v, hay: haystack(v) }))
      const strict = scored.filter((s) => tokens.every((t) => s.hay.includes(t)))
      const pool = strict.length ? strict : scored.filter((s) => tokens.some((t) => s.hay.includes(t)))
      const folded = fold(q)
      const score = (v: HanimeVideo) => {
        const name = fold(v.name)
        if (name === folded) return 1000
        if (name.startsWith(folded)) return 500
        return tokens.filter((t) => haystack(v).includes(t)).length * 50
      }
      items = pool.map((s) => s.v).sort((a, b) => score(b) - score(a))
    }
  }

  if (tag) {
    const group = TAG_GROUPS.find((g) => g.id === tag || g.label.toLowerCase() === tag)
    const set = new Set(group ? group.tags : [tag])
    items = items.filter((v) => v.tags.some((t) => set.has(t.text.toLowerCase()) || (t.slug ? set.has(t.slug) : false)))
  }
  if (brand) items = items.filter((v) => v.brand?.toLowerCase() === brand)
  if (input.censored === false) items = items.filter((v) => !v.censored)
  if (input.censored === true) items = items.filter((v) => v.censored)

  if (!q) {
    const sort = input.sort && input.sort in SORTERS ? input.sort : 'trending'
    items = [...items].sort(SORTERS[sort])
  }

  const page = Math.max(1, Math.floor(input.page ?? 1))
  const start = (page - 1) * PER_PAGE
  return {
    items: items.slice(start, start + PER_PAGE),
    total: items.length,
    page,
    hasNext: start + PER_PAGE < items.length,
  }
}

export async function getVideo(slug: string): Promise<HanimeVideo | null> {
  const all = await safeLoad()
  return all.find((v) => v.slug === slug) ?? null
}

export async function getRelated(video: HanimeVideo, limit = 12) {
  const all = await safeLoad()
  const byBrand = all.filter((v) => v.slug !== video.slug && video.brand && v.brand === video.brand)
  const byTag = all.filter(
    (v) => v.slug !== video.slug && v.tags.some((t) => video.tags.some((x) => x.text === t.text)),
  )
  const seen = new Set<number>()
  return [...byBrand, ...byTag].filter((v) => (seen.has(v.id) ? false : seen.add(v.id))).slice(0, limit)
}

export async function getTopTags(limit = 24) {
  const all = await safeLoad()
  const counts = new Map<string, number>()
  for (const v of all) for (const t of v.tags) counts.set(t.text, (counts.get(t.text) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([text, count]) => ({ text, count }))
}

export async function getStats() {
  const all = await safeLoad()
  return { total: all.length }
}

export async function randomSlug() {
  const all = await safeLoad()
  if (!all.length) return null
  return all[Math.floor(Math.random() * all.length)].slug
}
/* Tag families: one shelf per theme, several source tags each. Keeps the
   catalogue shallow-looking tag list from capping how deep a shelf goes. */
export const TAG_GROUPS: { id: string; label: string; tags: string[] }[] = [
  { id: 'oral', label: 'Oral', tags: ['blow job', 'boob job', 'hand job'] },
  { id: 'bosalma', label: 'Ic bosalma', tags: ['creampie', 'facial'] },
  { id: 'esaret', label: 'Esaret', tags: ['bondage', 'bdsm'] },
  { id: 'grup', label: 'Grup', tags: ['gangbang', 'threesome', 'orgy', 'harem'] },
  { id: 'okul', label: 'Okul', tags: ['school girl', 'teacher', 'virgin'] },
  { id: 'fantastik', label: 'Fantastik', tags: ['fantasy', 'monster', 'tentacle'] },
  { id: 'ntr', label: 'NTR', tags: ['ntr', 'incest'] },
  { id: 'hizmetci', label: 'Hizmetci', tags: ['maid'] },
  { id: 'kiyafet', label: 'Kostum', tags: ['swimsuit', 'cosplay'] },
  { id: 'kamusal', label: 'Kamusal', tags: ['public sex', 'filmed'] },
  { id: 'oyuncak', label: 'Oyuncak', tags: ['toys', 'masturbation'] },
  { id: 'yuz', label: 'Yuz ifadesi', tags: ['ahegao', 'x-ray'] },
  { id: 'sakin', label: 'Sakin', tags: ['vanilla', 'plot', 'comedy'] },
  { id: 'gozluk', label: 'Gozluk', tags: ['glasses'] },
  { id: 'sulu', label: 'Sulu', tags: ['watersports'] },
  { id: 'yuri', label: 'Yuri', tags: ['yuri'] },
  { id: 'milf', label: 'Milf', tags: ['milf'] },
  { id: 'anal', label: 'Anal', tags: ['anal'] },
]

export async function getTagGroups() {
  const all = await safeLoad()
  return TAG_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    count: all.filter((v) => v.tags.some((t) => g.tags.includes(t.text.toLowerCase()))).length,
  }))
    .filter((g) => g.count > 0)
    .sort((a, b) => b.count - a.count)
}

export async function getTopBrands(limit = 18) {
  const all = await safeLoad()
  const counts = new Map<string, number>()
  for (const v of all) if (v.brand) counts.set(v.brand, (counts.get(v.brand) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }))
}