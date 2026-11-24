import 'server-only'
import { searchR34 } from './rule34'

const WORKER = (process.env.HANIME_WORKER_URL || '').replace(/\/$/, '')

export type CosplayImage = { url: string; w: number; h: number }
export type CosplaySet = {
  id: string
  source: 'rd' | 'r34'
  author: string
  sub: string
  title: string
  permalink: string
  images: CosplayImage[]
}
export type CosplayPage = { sets: CosplaySet[]; hasNext: boolean; after: string }

export const SUBS = [
  { id: 'cosplaygirls', label: 'Cosplay Girls' },
  { id: 'nsfwcosplay', label: 'NSFW Cosplay' },
  { id: 'cosplaylewd', label: 'Cosplay Lewd' },
] as const

export const TAGS = ['genshin impact', 'hololive', 'blue archive', 'honkai', 'league of legends', 'nier', 'zelda'] as const

type RdData = {
  id: string
  author?: string
  subreddit?: string
  title?: string
  permalink?: string
  url?: string
  url_overridden_by_dest?: string
  gallery_data?: { items?: { media_id: string }[] }
  media_metadata?: Record<string, { s?: { u?: string; gif?: string } }>
  preview?: { images?: { source?: { url?: string; width?: number; height?: number } }[] }
}

const IMG = /\.(jpe?g|png|webp)(\?|$)/i
const unesc = (u: string) => u.replace(/&amp;/g, '&')

function imagesOf(d: RdData): CosplayImage[] {
  const out: CosplayImage[] = []
  const push = (raw: string, w: number, h: number) => {
    const u = unesc(raw)
    if (!/^https:\/\/(i|preview|external-preview)\.redd\.it\//.test(u)) return
    if (!out.some((o) => o.url === u)) out.push({ url: u, w, h })
  }

  const meta = d.media_metadata || {}
  for (const item of d.gallery_data?.items ?? []) {
    const m = meta[item.media_id]
    const src = m?.s?.u || m?.s?.gif
    if (src) push(src, 0, 0)
  }
  if (!out.length) {
    const direct = d.url_overridden_by_dest || d.url || ''
    if (IMG.test(direct)) push(direct, 0, 0)
  }
  if (!out.length) {
    const src = d.preview?.images?.[0]?.source
    if (src?.url) push(src.url, src.width ?? 0, src.height ?? 0)
  }
  return out
}

async function reddit(sub: string, after: string): Promise<CosplayPage> {
  const p = new URLSearchParams({ sub, sort: 'hot', lim: '50' })
  if (after) p.set('after', after)
  const res = await fetch(WORKER + '/reddit?' + p.toString(), { cache: 'no-store', signal: AbortSignal.timeout(15_000) })
  if (!res.ok) throw new Error('reddit ' + res.status)
  const json = (await res.json()) as { data?: { after?: string | null; children?: { data?: RdData }[] } }
  if (!json.data) throw new Error('reddit govde')
  const sets: CosplaySet[] = []
  for (const c of json.data.children ?? []) {
    const d = c.data
    if (!d?.id) continue
    if ((d.url || '').includes('v.redd.it')) continue
    const images = imagesOf(d)
    if (!images.length) continue
    sets.push({
      id: d.id,
      source: 'rd',
      author: d.author || 'bilinmiyor',
      sub: d.subreddit || sub,
      title: (d.title || '').trim().slice(0, 140),
      permalink: 'https://www.reddit.com' + (d.permalink || '/r/' + sub + '/comments/' + d.id + '/'),
      images,
    })
  }
  if (!sets.length) throw new Error('reddit bos')
  return { sets, hasNext: Boolean(json.data.after), after: json.data.after || '' }
}

async function r34(tag: string, page: number): Promise<CosplayPage> {
  const r = await searchR34(('cosplay ' + tag).trim(), page)
    const rank = (t: string[]) => (t.some((x) => x === 'photo' || x === 'real' || x === 'irl') ? 0 : 1)
  const sets: CosplaySet[] = [...r.items].sort((a, b) => rank(a.tags) - rank(b.tags)).map((i) => ({
    id: 'r34-' + i.id,
    source: 'r34' as const,
    author: '',
    sub: 'rule34',
    title: i.tags.slice(0, 6).join(' / '),
    permalink: 'https://rule34.us/index.php?r=posts/view&id=' + i.id,
    images: [{ url: i.file, w: 0, h: 0 }],
  }))
  return { sets, hasNext: r.hasNext, after: '' }
}

/** Reddit for real cosplayers; rule34 takes over for tags and whenever Reddit is unreachable. */
export async function searchCosplay(o: { sub?: string; tag?: string; page?: number; after?: string }): Promise<CosplayPage> {
  const tag = (o.tag || '').trim().slice(0, 40)
  const page = Math.max(1, o.page || 1)
  if (tag) return r34(tag, page)
  const sub = SUBS.some((s) => s.id === o.sub) ? (o.sub as string) : 'cosplaygirls'
  if (!WORKER) return r34('', page)
  try {
    return await reddit(sub, o.after || '')
  } catch {
    return r34('', page)
  }
}

export const fileUrl = (u: string) => '/api/cosplay/file?u=' + Buffer.from(u).toString('base64url')